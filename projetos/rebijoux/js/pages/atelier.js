import { $, $$, createStorage, download, esc, normalize } from '../../../shared/js/dom.js';
import { toast } from '../../../shared/js/shell.js';
import { buildMetadata, sha256, shortHash, validateDraft } from '../core.js';
import { checkProof, parseProof, stamp, writeProof } from '../ots.js';
import { l, moment, openCertificate, start } from '../ui.js';

start();
const storage = createStorage('rebijoux:');
const form = $('#fiche');
const input = form.elements;
const FIELDS = ['name', 'creator', 'metal', 'title', 'weight', 'stones', 'size', 'price', 'description'];
const drafts = () => storage.read('brouillons', []);
let photo = null;
let current = null;

const MESSAGES = {
  required: l('Champ obligatoire.', 'Required field.', 'Campo obrigatório.'),
  weight: l('Indiquez un poids entre 0 et 5 000 g.', 'Enter a weight between 0 and 5,000 g.', 'Informe um peso entre 0 e 5.000 g.'),
  price: l('Indiquez un montant valide.', 'Enter a valid amount.', 'Informe um valor válido.'),
  personal: l('Retirez l’e-mail, le téléphone ou l’IBAN : une blockchain ne s’efface pas.', 'Remove the email, phone number or IBAN: a blockchain cannot be erased.', 'Retire o e-mail, telefone ou IBAN: o que vai para a blockchain não se apaga.'),
  photo: l('Ajoutez une photo du bijou.', 'Add a photo of the jewel.', 'Adicione uma foto da joia.')
};
const values = () => ({ ...Object.fromEntries(FIELDS.map((f) => [f, input[f].value])), ...photo });

function preview() {
  const d = values();
  $('#apercu-nom').textContent = d.name.trim() || l('Nom du bijou', 'Name of the jewel', 'Nome da joia');
  $('#apercu-par').textContent = d.creator.trim() || l('Créateur ou créatrice', 'Maker', 'Quem criou');
  $('#apercu-detail').textContent = [d.metal.trim() && `${d.metal.trim()} ${d.title}‰`, d.stones.trim(), d.weight.trim() && `${d.weight.trim()} g`].filter(Boolean).join(', ');
  $('#apercu-photo').innerHTML = photo ? `<img src="${esc(photo.thumb)}" alt="">` : '';
  $('#apercu-hash').textContent = photo?.photoHash ?? l('L’empreinte apparaît avec la photo.', 'The fingerprint appears with the photo.', 'A impressão digital aparece com a foto.');
}

let reading = 0;
async function readPhoto(file) {
  if (!file) return;
  const turn = ++reading;
  let next = null;
  try {
    if (file.size > 40e6) throw new Error('size');
    const bytes = await file.arrayBuffer();
    const bitmap = await createImageBitmap(new Blob([bytes], { type: file.type }));
    const scale = Math.min(1, 480 / Math.max(bitmap.width, bitmap.height));
    const canvas = Object.assign(document.createElement('canvas'), { width: Math.round(bitmap.width * scale), height: Math.round(bitmap.height * scale) });
    canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    next = {
      photoHash: await sha256(bytes), photoBytes: file.size, photoType: file.type.replace('image/', '').toUpperCase(),
      photoWidth: bitmap.width, photoHeight: bitmap.height, thumb: canvas.toDataURL('image/webp', 0.8)
    };
  } catch { /* next continua nulo e a mensagem aparece abaixo */ }
  if (turn !== reading) return; // outra foto foi escolhida enquanto esta era lida
  if (next) photo = next;
  $('[data-error=photo]').textContent = next ? '' : l('Cette image ne peut pas être lue. Utilisez un JPG, PNG ou WebP de moins de 40 Mo.', 'This image cannot be read. Use a JPG, PNG or WebP under 40 MB.', 'Não foi possível ler esta imagem. Use JPG, PNG ou WebP com menos de 40 MB.');
  preview();
}

function valid() {
  const errors = validateDraft(values());
  $$('[data-error]', form).forEach((el) => { el.textContent = MESSAGES[errors[el.dataset.error]] ?? ''; });
  FIELDS.forEach((f) => input[f].setAttribute('aria-invalid', Boolean(errors[f])));
  const first = ['photo', ...FIELDS].find((f) => errors[f]);
  if (first) input[first].focus();
  return !first;
}

const json = (d) => JSON.stringify(buildMetadata(d), null, 2);
const fileName = (name) => normalize(name).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'passeport';
const pack = (bytes) => btoa(String.fromCharCode(...bytes));
const unpack = (text) => Uint8Array.from(atob(text), (c) => c.charCodeAt(0));

/* d.seal = { json, proof, height, time }: a ficha exata que foi datada e a prova dela. height e time só depois do bloco. */
function sealRow(d) {
  if (!d.seal) return '';
  const status = d.seal.height ? `${l('Daté sur Bitcoin :', 'Dated on Bitcoin:', 'Datado no Bitcoin:')} ${moment(d.seal.time)}, ${l('bloc', 'block', 'bloco')} ${d.seal.height}.`
    : l('Envoyé. Le bloc Bitcoin sort en quelques heures.', 'Sent. The Bitcoin block takes a few hours.', 'Enviado. O bloco do Bitcoin sai em algumas horas.');
  const changed = json(d) === d.seal.json ? '' : ` ${l('La fiche a changé depuis : datez-la à nouveau.', 'The record has changed since: timestamp it again.', 'A ficha mudou depois disso: registre de novo.')}`;
  return `<p class="seal-line"><span>${status}${changed}</span>
      ${d.seal.height ? '' : `<button type="button" class="link" data-check="${esc(d.id)}">${l('Actualiser', 'Refresh', 'Atualizar')}</button>`}
      <button type="button" class="link" data-sealed="${esc(d.id)}">${l('Fiche datée (.json)', 'Dated record (.json)', 'Ficha datada (.json)')}</button>
      <button type="button" class="link" data-proof="${esc(d.id)}">${l('Preuve (.ots)', 'Proof (.ots)', 'Prova (.ots)')}</button></p>`;
}
const setSeal = (id, seal) => storage.write('brouillons', drafts().map((d) => (d.id === id ? { ...d, seal } : d)));

function drawList() {
  const list = drafts();
  $('#brouillons').hidden = !list.length;
  $('#liste').innerHTML = list.map((d) => `<li><img src="${esc(d.thumb)}" alt="" width="64" height="64"><div><b>${esc(d.name)}</b><span>${esc(d.creator)}, <span class="hash">${esc(shortHash(d.photoHash, 8))}</span></span></div>
    ${sealRow(d)}<button type="button" class="btn ghost" data-edit="${esc(d.id)}">${l('Ouvrir', 'Open', 'Abrir')}<span class="visually-hidden"> ${esc(d.name)}</span></button>
    <button type="button" class="btn ghost" data-remove="${esc(d.id)}">${l('Supprimer', 'Delete', 'Excluir')}<span class="visually-hidden"> ${esc(d.name)}</span></button></li>`).join('');
}

function fill(draft) {
  form.reset();
  if (draft) FIELDS.forEach((f) => { input[f].value = draft[f] ?? ''; });
  photo = draft ? Object.fromEntries(Object.entries(draft).filter(([k]) => k.startsWith('photo') || k === 'thumb')) : null;
  current = draft?.id ?? null;
  reading++;
  $$('[data-error]', form).forEach((el) => { el.textContent = ''; });
  FIELDS.forEach((f) => input[f].removeAttribute('aria-invalid'));
  preview();
  input.name.focus();
}

input.photo.addEventListener('change', (e) => readPhoto(e.target.files[0]));
form.addEventListener('input', preview);
function save() {
  const list = drafts();
  const at = list.findIndex((d) => d.id === current);
  const draft = { ...values(), id: current ?? crypto.randomUUID(), seal: list[at]?.seal };
  current = draft.id;
  return storage.write('brouillons', at < 0 ? [draft, ...list] : list.with(at, draft));
}
form.addEventListener('submit', (e) => {
  e.preventDefault();
  if (!valid()) return;
  const saved = save();
  toast(saved ? l('Brouillon enregistré dans ce navigateur.', 'Draft saved in this browser.', 'Rascunho salvo neste navegador.')
    : l('Le navigateur a refusé l’enregistrement. Téléchargez la fiche pour la garder.', 'The browser refused to save. Download the record to keep it.', 'O navegador não deixou salvar. Baixe a ficha para guardar.'));
});
$('#telecharger').addEventListener('click', () => {
  if (!valid()) return;
  download(`${fileName(input.name.value)}.json`, 'application/json', json(values()));
});
$('#sceller').addEventListener('click', async (e) => {
  if (!valid()) return;
  const button = e.currentTarget;
  save();
  const id = current;
  const name = fileName(input.name.value);
  const text = json(values());
  button.disabled = true;
  try {
    const proof = writeProof(await stamp(await sha256(new TextEncoder().encode(text))));
    if (!setSeal(id, { json: text, proof: pack(proof) })) download(`${name}.json.ots`, 'application/octet-stream', proof);
    toast(l('Empreinte envoyée. Gardez la fiche datée et sa preuve, dans la liste ci-dessous.', 'Fingerprint sent. Keep the dated record and its proof, in the list below.', 'Impressão digital enviada. Guarde a ficha datada e a prova, na lista abaixo.'));
  } catch {
    toast(l('Les serveurs de datation n’ont pas répondu. Le brouillon est gardé, réessayez.', 'The timestamp servers did not answer. Your draft is kept, try again.', 'Os servidores de registro não responderam. O rascunho foi guardado, tente de novo.'));
  }
  button.disabled = false;
});
/* Baixa os arquivos do carimbo ou procura o bloco dele */
async function useSeal({ id, seal }, { check, sealed }) {
  const name = fileName(JSON.parse(seal.json).name);
  if (sealed) { download(`${name}.json`, 'application/json', seal.json); return; }
  if (!check) { download(`${name}.json.ots`, 'application/octet-stream', unpack(seal.proof)); return; }
  const root = await parseProof(unpack(seal.proof));
  const { state, height, time } = await checkProof(root);
  if (state === 'ok') setSeal(id, { ...seal, proof: pack(writeProof(root)), height, time });
  else toast(l('Pas encore de bloc. Réessayez dans quelques heures.', 'No block yet. Try again in a few hours.', 'Ainda sem bloco. Tente de novo em algumas horas.'));
}
$('#apercu-certificat').addEventListener('click', () => {
  if (!valid()) return;
  const d = values();
  openCertificate($('#certificat'), {
    name: d.name, creator: d.creator, photoHash: d.photoHash,
    rows: [
      [l('Métal', 'Metal', 'Metal'), `${d.metal} ${d.title}‰`], [l('Pierres', 'Stones', 'Pedras'), d.stones], [l('Taille', 'Size', 'Tamanho'), d.size],
      [l('Poids', 'Weight', 'Peso'), `${d.weight} g`], [l('Prix', 'Price', 'Preço'), d.price && `${d.price} €`]
    ]
  });
});
$('#nouveau').addEventListener('click', () => fill(null));
$('#liste').addEventListener('click', async (e) => {
  const button = e.target.closest('button');
  const { edit, remove, check, sealed, proof } = button?.dataset ?? {};
  const list = drafts();
  const asked = list.find((d) => d.seal && d.id === (check ?? sealed ?? proof));
  if (asked) {
    button.disabled = true;
    await useSeal(asked, button.dataset);
    button.disabled = false;
    return;
  }
  const at = list.findIndex((d) => d.id === (edit ?? remove));
  if (at < 0) return;
  const draft = list[at];
  if (edit) { fill(draft); return; }
  storage.write('brouillons', list.toSpliced(at, 1));
  if (current === draft.id) current = null;
  toast(l('Brouillon supprimé.', 'Draft deleted.', 'Rascunho excluído.'), { label: l('Annuler', 'Undo', 'Desfazer'), run: () => storage.write('brouillons', drafts().toSpliced(at, 0, draft)) });
});
storage.subscribe(drawList);
drawList();
preview();
