import { $, esc } from '../../../shared/js/dom.js';
import { checkRegister, loadRegister } from '../chain.js';
import { KNOWN_FILES, parseReference, reference, sha256 } from '../core.js';
import { checkProof, parseProof, proofHash } from '../ots.js';
import { describeSeal, l, runVerification, showSeal, start, up } from '../ui.js';

start();
showSeal($('#sceau'));

/* Por referência */
const form = $('#recherche');
const input = form.elements.ref;

async function search(text) {
  const ref = parseReference(text);
  $('#erreur-ref').textContent = ref ? '' : l('Référence non reconnue. Collez un lien Etherscan ou un code comme RBJ-2-1 ou VS-3.', 'Reference not recognised. Paste an Etherscan link or a code such as RBJ-2-1 or VS-3.', 'Referência não reconhecida. Cole um link do Etherscan ou um código como RBJ-2-1 ou VS-3.');
  input.setAttribute('aria-invalid', !ref);
  if (!ref) { input.focus(); return; }
  input.value = reference(ref);
  history.replaceState(null, '', `?ref=${encodeURIComponent(input.value)}`);
  const button = $('button', form);
  button.disabled = true;
  await runVerification($('#resultat'), ref);
  button.disabled = false;
}
form.addEventListener('submit', (e) => { e.preventDefault(); if (!$('button', form).disabled) search(input.value); });
const asked = new URLSearchParams(location.search).get('ref');
if (asked) { input.value = asked; search(asked); }

/* Por arquivo: o hash é calculado aqui mesmo e nada é enviado */
const FILES = {
  photo: ['ok', l('C’est la photo enregistrée', 'This is the registered photo', 'Esta é a foto registrada'), l('Son empreinte est celle de la bague émeraude, inscrite dans la fiche liée à la blockchain.', 'Its fingerprint is that of the emerald ring, stored in the record linked to the blockchain.', 'A impressão digital é a do anel de esmeralda, gravada na ficha ligada à blockchain.')],
  old: ['warn', l('Ancienne version du certificat', 'Old version of the certificate', 'Versão antiga do certificado'), l('Ce PDF de 2025 est intact, mais il a été remplacé par l’édition 2, inscrite dans le registre.', 'This 2025 PDF is intact, but it was replaced by edition 2, which is in the register.', 'Este PDF de 2025 está intacto, mas foi substituído pela edição 2, que está no registro.')],
  none: ['bad', l('Fichier inconnu', 'Unknown file', 'Arquivo desconhecido'), l('Ni les passeports ni le registre ne contiennent cette empreinte. Une photo recadrée, convertie ou envoyée par messagerie devient un autre fichier.', 'Neither the passports nor the register contain this fingerprint. A photo that was cropped, converted or sent through a messaging app becomes a different file.', 'Nem os passaportes nem o registro têm esta impressão digital. Uma foto recortada, convertida ou enviada por mensagem vira outro arquivo.')],
  large: ['warn', l('Fichier trop lourd', 'File too large', 'Arquivo grande demais'), l('La limite est de 200 Mo.', 'The limit is 200 MB.', 'O limite é de 200 MB.')],
  broken: ['warn', l('Fichier illisible', 'Unreadable file', 'Arquivo ilegível'), l('Le navigateur n’a pas pu l’ouvrir.', 'The browser could not open it.', 'O navegador não conseguiu abrir.')],
  offline: ['warn', l('Registre indisponible', 'Register unavailable', 'Registro indisponível'), l('L’empreinte est calculée, mais le registre n’a pas pu être lu. Réessayez.', 'The fingerprint was computed, but the register could not be read. Try again.', 'A impressão digital foi calculada, mas não deu para ler o registro. Tente de novo.')],
  proof: ['warn', l('Ajoutez le fichier d’origine', 'Add the original file', 'Adicione o arquivo original'), l('Une preuve .ots se vérifie avec son fichier. Choisissez les deux en même temps.', 'An .ots proof is checked with its file. Choose both at the same time.', 'A prova .ots é conferida junto com o arquivo dela. Escolha os dois ao mesmo tempo.')],
  mismatch: ['bad', l('La preuve ne correspond pas', 'The proof does not match', 'A prova não corresponde'), l('Ce fichier n’est pas celui qui a été daté, ou il a changé depuis.', 'This file is not the one that was timestamped, or it has changed since.', 'Este arquivo não é o que foi registrado, ou mudou depois.')],
  badproof: ['warn', l('Preuve illisible', 'Unreadable proof', 'Prova ilegível'), l('Ce fichier .ots est endommagé ou utilise un format non pris en charge.', 'This .ots file is damaged or uses an unsupported format.', 'Este arquivo .ots está danificado ou usa um formato não aceito.')]
};
const KINDS = {
  certificate: l('Certificat officiel, intact', 'Official certificate, intact', 'Certificado oficial, intacto'),
  report: l('Rapport officiel, intact', 'Official report, intact', 'Relatório oficial, intacto'),
  sheet: l('Fiche de bijou, intacte', 'Jewel record, intact', 'Ficha de joia, intacta'),
  private: l('Document privé de Rebijoux, intact', 'Private Rebijoux document, intact', 'Documento privado da Rebijoux, intacto')
};
/* Devolve [tom, título, texto, link] para um arquivo, com ou sem prova .ots ao lado */
async function examine(hash, proofBytes) {
  if (proofBytes) {
    let proof;
    try { proof = await parseProof(proofBytes); } catch { return FILES.badproof; }
    if (proofHash(proof) !== hash) return FILES.mismatch;
    const seal = await checkProof(proof);
    if (seal.state === 'pending') return ['warn', l('Preuve valable, bloc en attente', 'Valid proof, block pending', 'Prova válida, bloco pendente'), l('La date Bitcoin est fixée en quelques heures. Revenez avec les deux mêmes fichiers.', 'The Bitcoin date is fixed within a few hours. Come back with the same two files.', 'A data no Bitcoin é fixada em algumas horas. Volte com os mesmos dois arquivos.')];
    if (seal.state === 'fail') return FILES.mismatch;
    const [tone, title, text, link] = describeSeal(seal);
    return [tone, seal.state === 'ok' ? l('Fichier intact et daté sur Bitcoin', 'File intact and dated on Bitcoin', 'Arquivo intacto e datado no Bitcoin') : title, text, link];
  }
  if (KNOWN_FILES[hash]) return FILES[KNOWN_FILES[hash]];
  let found;
  try { found = (await loadRegister(up)).data.documents.find((d) => d.sha256 === hash); } catch { return FILES.offline; }
  if (!found) return FILES.none;
  const [tone, title, text, link] = describeSeal(await checkRegister(up));
  return [tone, KINDS[found.kind], `${title}. ${text}`, link];
}

let turn = 0;
async function checkFiles(list) {
  const files = [...list];
  if (!files.length) return;
  const mine = ++turn;
  const proof = files.find((f) => /\.ots$/i.test(f.name));
  const file = files.find((f) => f !== proof);
  const box = $('#resultat-fichier');
  box.hidden = false;
  delete box.dataset.tone;
  box.innerHTML = `<p>${l('Calcul de l’empreinte…', 'Computing the fingerprint…', 'Calculando a impressão digital…')}</p>`;
  let answer = FILES.proof, hash = '';
  if (file && (file.size > 200e6 || proof?.size > 1e6)) answer = FILES.large;
  else if (file) {
    try {
      hash = await sha256(await file.arrayBuffer());
      answer = await examine(hash, proof && new Uint8Array(await proof.arrayBuffer()));
    } catch { answer = FILES.broken; }
  }
  if (mine !== turn) return; // outro arquivo foi escolhido enquanto este era conferido
  const [tone, title, text, link = ''] = answer;
  box.innerHTML = `<h3>${title}</h3><p>${text}</p>${link}<dl><dt>${l('Fichier', 'File', 'Arquivo')}</dt><dd>${esc((file ?? proof).name)}</dd>${hash && `<dt>SHA-256</dt><dd class="hash">${hash}</dd>`}</dl>`;
  box.dataset.tone = tone;
}
$('#fichier').addEventListener('change', (e) => { checkFiles(e.target.files); e.target.value = ''; });
const drop = $('#depot');
for (const type of ['dragover', 'dragleave', 'drop']) {
  drop.addEventListener(type, (e) => {
    e.preventDefault();
    drop.classList.toggle('over', type === 'dragover');
    if (type === 'drop') checkFiles(e.dataTransfer.files);
  });
}
