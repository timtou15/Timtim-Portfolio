/* Perfis dos pets: foto reduzida no próprio navegador e carteira de vacinas. */
import { $, avatar, esc, initPage, setError, toast } from '../ui.js';
import { SIZES, iso, longDate, parse, vaccineStatus } from '../core.js';
import * as state from '../state.js';

const list = $('#pets');
const dialog = $('#editar');
const form = $('#form-pet');
const el = form.elements;
const today = iso(new Date());
const shortDate = (d) => parse(d).toLocaleDateString('pt-BR');
let current = null;
let photo = '';

function draw() {
  const pets = state.pets();
  const next = (p) => state.bookings().filter((b) => b.pet.toLowerCase() === p.name.toLowerCase() && b.date >= today)
    .sort((a, b) => a.date.localeCompare(b.date) || a.start - b.start)[0];
  list.innerHTML = pets.map((p) => {
    const visit = next(p);
    return `<article class="pet" data-pet="${esc(p.id)}">
      <header>${avatar(p)}<div><h2>${esc(p.name)}</h2><p class="hint">${esc(p.species)}, porte ${SIZES[p.size]?.name.toLowerCase() || 'a definir'}</p></div></header>
      ${p.allergy ? `<p class="alert"><b>Alergia:</b> ${esc(p.allergy)}</p>` : ''}
      <p>${visit ? `Próxima visita: <a href="meus-agendamentos.html">${longDate(visit.date)}</a>` : 'Nenhuma visita marcada.'}</p>
      <h3>Vacinas</h3>
      <ul class="vaccines">${p.vaccines.map((v) => {
        const s = vaccineStatus(v.next, today);
        return `<li><div><b>${esc(v.name)}</b><span class="hint">Aplicada em ${shortDate(v.date)}${v.next ? `, próxima em ${shortDate(v.next)}` : ''}</span></div><span class="badge ${s.level}">${s.text}</span>
          <button type="button" class="linkish" data-del-vaccine="${esc(v.id)}" aria-label="Apagar vacina ${esc(v.name)}">Apagar</button></li>`;
      }).join('') || '<li class="hint">Nenhuma vacina anotada.</li>'}</ul>
      <details class="add-vaccine"><summary>Anotar vacina</summary><form data-vaccine novalidate>
        <div class="field"><label>Nome <input type="text" name="nome" list="vacinas" maxlength="40" autocomplete="off"></label></div>
        <div class="pair"><div class="field"><label>Aplicada em <input type="date" name="data" max="${today}"></label></div><div class="field"><label>Próxima dose <input type="date" name="proxima"></label></div></div>
        <p class="error" role="alert"></p><button class="btn small">Guardar vacina</button></form></details>
      <div class="row"><a class="btn small" href="agendamento.html?pet=${encodeURIComponent(p.id)}">Agendar</a><button type="button" class="btn ghost small" data-edit>Editar</button><button type="button" class="linkish" data-del>Excluir</button></div></article>`;
  }).join('') || '<div class="empty"><h2>Nenhum pet por aqui</h2><p>Cadastre o seu para agendar mais rápido e acompanhar as vacinas.</p><button type="button" class="btn" data-new>Cadastrar pet</button></div>';
  $('#novo').hidden = !pets.length;
}

/* Corta no centro e reduz para 240 px, para caber no armazenamento do navegador */
async function shrink(file) {
  const bitmap = await createImageBitmap(file);
  const side = Math.min(bitmap.width, bitmap.height);
  const canvas = Object.assign(document.createElement('canvas'), { width: 240, height: 240 });
  canvas.getContext('2d').drawImage(bitmap, (bitmap.width - side) / 2, (bitmap.height - side) / 2, side, side, 0, 0, 240, 240);
  bitmap.close();
  return canvas.toDataURL('image/jpeg', 0.82);
}
function drawPhoto() {
  $('#previa').innerHTML = avatar({ photo });
  $('#tirar-foto').hidden = !photo;
}

function open(pet) {
  current = pet;
  form.reset();
  ['nome', 'foto', 'alergia'].forEach((k) => setError(form, k, ''));
  photo = pet?.photo || '';
  if (pet) { el.nome.value = pet.name; el.especie.value = pet.species; el.porte.value = pet.size; el.alergia.value = pet.allergy; }
  $('#editar-titulo').textContent = pet ? `Editar ${pet.name}` : 'Novo pet';
  drawPhoto();
  dialog.showModal();
}

el.foto.addEventListener('change', async () => {
  const [file] = el.foto.files;
  if (!file) return;
  try { photo = await shrink(file); setError(form, 'foto', ''); drawPhoto(); } catch { setError(form, 'foto', 'Não deu para abrir essa imagem. Tente um JPG ou PNG.'); }
  el.foto.value = '';
});
$('#tirar-foto').addEventListener('click', () => { photo = ''; drawPhoto(); el.foto.focus(); });
form.addEventListener('input', (e) => setError(form, e.target.name, ''));
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const name = el.nome.value.trim();
  if (!name) { setError(form, 'nome', 'Informe o nome do pet.'); el.nome.focus(); return; }
  const pet = { id: current?.id || state.newId('PET'), name, species: el.especie.value, size: el.porte.value, allergy: el.alergia.value.trim(), photo, vaccines: current?.vaccines || [] };
  const saved = state.savePet(pet);
  dialog.close();
  toast(saved ? `${name} está guardado.` : 'O navegador não deixou guardar. Os dados valem só nesta página.');
});

document.addEventListener('click', (e) => {
  if (e.target.closest('[data-new]')) open(null);
  const id = e.target.closest('[data-pet]')?.dataset.pet;
  const pet = state.pets().find((p) => p.id === id);
  if (!pet) return;
  if (e.target.closest('[data-edit]')) open(pet);
  if (e.target.closest('[data-del]')) {
    const before = state.pets();
    state.setPets(before.filter((p) => p.id !== id));
    toast(`${pet.name} foi excluído.`, { label: 'Desfazer', run: () => state.setPets(before) });
  }
  const vaccine = e.target.closest('[data-del-vaccine]')?.dataset.delVaccine;
  if (vaccine) {
    state.savePet({ ...pet, vaccines: pet.vaccines.filter((v) => v.id !== vaccine) });
    toast('Vacina apagada.', { label: 'Desfazer', run: () => state.savePet(pet) });
  }
});
list.addEventListener('submit', (e) => {
  e.preventDefault();
  const f = e.target;
  const pet = state.pets().find((p) => p.id === f.closest('[data-pet]').dataset.pet);
  const [name, date, next] = [f.nome.value.trim(), f.data.value, f.proxima.value];
  const problem = !name ? 'Informe o nome da vacina.' : !date || date > today ? 'Informe quando foi aplicada, até hoje.' : next && next <= date ? 'A próxima dose precisa ser depois da aplicação.' : '';
  $('.error', f).textContent = problem;
  if (problem) return;
  state.savePet({ ...pet, vaccines: [...pet.vaccines, { id: state.newId('V'), name, date, next }].sort((a, b) => (a.next || '9999').localeCompare(b.next || '9999')) });
  toast(`Vacina anotada para ${pet.name}.`);
});
state.subscribe(draw);
draw();
initPage();
