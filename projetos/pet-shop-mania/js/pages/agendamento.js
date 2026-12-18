/* Agendamento em quatro etapas, com rascunho salvo e horários recalculados a cada mudança. */
import { $, $$, avatar, downloadIcs, esc, icon, initPage, money, setError, toast } from '../ui.js';
import { SERVICES, SIZES, clock, dayStatus, duration, durationText, fits, longDate, names, quote, service, slots } from '../core.js';
import { createCalendar } from '../calendar.js';
import * as state from '../state.js';

const form = $('#form-agenda');
const el = form.elements;
const query = new URLSearchParams(location.search);
const editing = state.bookings().find((b) => b.id === query.get('remarcar'));
const steps = $$('[data-step]', form);
const TEXT = ['especie', 'pet', 'alergia', 'endereco', 'tutor', 'telefone'];
let step = 0;
let date = '';
let start = null;

const chosen = () => $$('[name=servico]:checked', form).map((i) => i.value);
const size = () => el.porte.value;
const val = (k) => el[k].value.trim();
const options = () => ({ now: new Date(), ignore: editing?.id });

const calendar = createCalendar($('#calendario'), {
  // Para o botão de próximo mês, o domingo não conta como indisponível
  status: (d) => dayStatus(state.bookings(), d, duration(chosen()), options()),
  onPick(d) { date = d; start = null; setError(form, 'data', ''); drawSlots(); drawSummary(); save(); }
});

function drawPets() {
  const list = state.pets();
  $('#pets-salvos').hidden = !list.length || Boolean(editing);
  $('#pets-salvos .choices').innerHTML = list.map((p) =>
    `<button type="button" class="pet-pick" data-pet="${esc(p.id)}">${avatar(p)}<b>${esc(p.name)}</b></button>`).join('');
}

function drawSlots() {
  const box = $('#horarios');
  if (!date) { box.innerHTML = '<p class="hint">Escolha um dia no calendário para ver os horários.</p>'; return; }
  const list = slots(state.bookings(), date, duration(chosen()), options());
  if (!list.some((s) => s.start === start && s.free)) start = null;
  box.innerHTML = `<p class="hint">${longDate(date)}</p>` + (list.some((s) => s.free)
    ? `<div class="slots">${list.map((s) => `<label class="slot"><input type="radio" name="hora" value="${s.start}"${s.free ? '' : ' disabled'}${s.start === start ? ' checked' : ''}><span>${clock(s.start)}</span></label>`).join('')}</div>`
    : '<p>Nenhum horário livre para esse tempo de atendimento. Tente outro dia.</p>');
}

function drawSummary() {
  const ids = chosen();
  SERVICES.forEach((s) => {
    $(`[data-price="${s.id}"]`).textContent = size() ? money(s.price[size()]) : `a partir de ${money(s.price.pequeno)}`;
  });
  $('#campo-alergia').hidden = !el.temAlergia.checked;
  $('#campo-endereco').hidden = !ids.includes('taxidog');
  const q = ids.length && size() ? quote(ids, size()) : null;
  const rows = [
    ['Pet', val('pet')], ['Porte', size() && SIZES[size()].name], ['Serviços', ids.length && names(ids)],
    ['Duração', duration(ids) && durationText(duration(ids))],
    ['Quando', date && start !== null && `${longDate(date)}, ${clock(start)}`],
    q?.discount && ['Banho + tosa', `− ${money(q.discount)}`]
  ].filter(Boolean);
  $('#resumo').innerHTML = rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${v ? esc(v) : '<span class="hint">A definir</span>'}</dd></div>`).join('');
  $('#total').textContent = q ? money(q.total) : 'A definir';
}

/* Erros de cada etapa. A ordem dos campos é a ordem do foco. */
const CHECKS = [
  () => ({ pet: val('pet') ? '' : 'Informe o nome do pet.', porte: size() ? '' : 'Escolha o porte.',
    alergia: el.temAlergia.checked && !val('alergia') ? 'Descreva a alergia.' : '' }),
  () => {
    const ids = chosen();
    return { servico: !ids.length ? 'Escolha pelo menos um serviço.' : ids.every((i) => service(i).addon) ? 'O TaxiDog acompanha outro serviço. Escolha mais um.' : '',
      endereco: ids.includes('taxidog') && !val('endereco') ? 'Informe onde buscamos o pet.' : '' };
  },
  () => ({ data: date ? '' : 'Escolha o dia.', hora: date && start === null ? 'Escolha um horário livre.' : '' }),
  () => {
    const digits = val('telefone').replace(/\D/g, '').length;
    return { tutor: val('tutor') ? '' : 'Informe seu nome.', telefone: digits === 10 || digits === 11 ? '' : 'Informe o telefone com DDD.' };
  }
];
function validate(n) {
  const errors = CHECKS[n]();
  Object.entries(errors).forEach(([k, m]) => setError(form, k, m));
  const first = Object.keys(errors).find((k) => errors[k]);
  if (!first) return true;
  if (step !== n) show(n);
  const target = first === 'data' ? $('#calendario [tabindex="0"]') : el[first]?.focus ? el[first] : $(`[name="${first}"]:not(:disabled)`, form);
  target?.focus();
  return false;
}

function show(n, focus = false) {
  step = n;
  steps.forEach((s, i) => { s.hidden = i !== n; });
  $$('#etapas button').forEach((b, i) => {
    b.toggleAttribute('aria-current', i === n);
    if (i === n) b.setAttribute('aria-current', 'step');
    b.parentElement.classList.toggle('done', i < n);
  });
  $('#voltar').hidden = n === 0;
  $('#avancar').textContent = n < 3 ? 'Continuar' : editing ? 'Confirmar novo horário' : 'Confirmar agendamento';
  if (n === 2) { calendar.refresh(); drawSlots(); }
  if (focus) {
    $('legend', steps[n]).focus({ preventScroll: true });
    $('#etapas').scrollIntoView({ block: 'start' });
  }
}

function save() {
  if (editing) return;
  state.setDraft({ ...Object.fromEntries(TEXT.map((k) => [k, el[k].value])), temAlergia: el.temAlergia.checked, porte: size(), services: chosen(), date, start, step });
}
function fill(data) {
  TEXT.forEach((k) => { if (data[k]) el[k].value = data[k]; });
  el.temAlergia.checked = Boolean(data.temAlergia ?? data.alergia);
  if (SIZES[data.porte]) el.porte.value = data.porte;
  $$('[name=servico]', form).forEach((i) => { i.checked = (data.services || []).includes(i.value); });
  if (data.date && Number.isInteger(data.start) && fits(state.bookings(), data.date, data.start, duration(chosen()), options())) {
    date = data.date;
    start = data.start;
  }
}
function usePet(p) {
  fill({ services: chosen(), especie: p.species, pet: p.name, porte: p.size, date, start });
  el.temAlergia.checked = Boolean(p.allergy);
  el.alergia.value = p.allergy || '';
  ['pet', 'porte', 'alergia'].forEach((k) => setError(form, k, ''));
  drawSummary();
  save();
}

/* ---------- Início ---------- */
drawPets();
const draft = state.draft();
if (editing) {
  $('#titulo-agenda').textContent = `Remarcar horário de ${editing.pet}`;
  fill(editing);
} else if (draft) {
  fill(draft);
}
const wanted = (query.get('servicos') || query.get('servico') || '').split(',').filter(service);
if (wanted.length) $$('[name=servico]', form).forEach((i) => { i.checked = wanted.includes(i.value); });
if (SIZES[query.get('porte')]) el.porte.value = query.get('porte');
const asked = state.pets().find((p) => p.id === query.get('pet'));
if (asked) usePet(asked);
calendar.select(date);
drawSlots();
drawSummary();
show(editing ? 2 : 0);
if (draft?.pet && !editing && !asked && !wanted.length) {
  toast('Recuperamos o que você já tinha preenchido.', { label: 'Começar do zero', run: () => { state.setDraft(null); location.href = 'agendamento.html'; } });
}
initPage();

form.addEventListener('click', (e) => {
  const pick = e.target.closest('[data-pet]');
  if (pick) { usePet(state.pets().find((p) => p.id === pick.dataset.pet)); show(1, true); save(); }
});
form.addEventListener('input', (e) => {
  const { name, value } = e.target;
  if (name === 'hora') start = Number(value);
  if (name === 'telefone') {
    const d = value.replace(/\D/g, '').slice(0, 11);
    e.target.value = d.length < 3 ? d : `(${d.slice(0, 2)}) ${d.length > 6 ? `${d.slice(2, -4)}-${d.slice(-4)}` : d.slice(2)}`;
  }
  if (name === 'servico' && date && start !== null && !fits(state.bookings(), date, start, duration(chosen()), options())) start = null;
  setError(form, name === 'temAlergia' ? 'alergia' : name, '');
  drawSummary();
  save();
});
$('#voltar').addEventListener('click', () => { show(step - 1, true); save(); });
$('#etapas').addEventListener('click', (e) => {
  const target = $$('#etapas button').indexOf(e.target.closest('button'));
  if (target < 0) return;
  for (let i = step; i < target; i++) if (!validate(i)) return;
  show(target, true);
  save();
});

form.addEventListener('submit', (e) => {
  e.preventDefault();
  if (step < 3) {
    if (validate(step)) { show(step + 1, true); save(); }
    return;
  }
  if (![0, 1, 2, 3].every(validate)) return;
  const services = chosen();
  // Outra aba pode ter ocupado o horário depois que a lista foi desenhada
  if (!fits(state.bookings(), date, start, duration(services), options())) {
    start = null;
    show(2, true);
    drawSummary();
    setError(form, 'hora', 'Esse horário não está mais livre. Escolha outro.');
    return;
  }
  const booking = {
    id: editing?.id || state.newId('PSM'), especie: val('especie'), pet: val('pet'), porte: size(), services,
    alergia: el.temAlergia.checked ? val('alergia') : '', endereco: services.includes('taxidog') ? val('endereco') : '',
    date, start, tutor: val('tutor'), telefone: val('telefone'), total: quote(services, size()).total
  };
  state.saveBooking(booking);
  if (!editing) state.setDraft(null);
  const known = state.pets().some((p) => p.name.toLowerCase() === booking.pet.toLowerCase());
  $('#agenda').hidden = true;
  $('#sucesso').hidden = false;
  $('#sucesso-texto').textContent = `${booking.pet} tem horário em ${longDate(date)}, às ${clock(start)} (${names(services)}). Código ${booking.id}.`;
  $('#baixar-ics').addEventListener('click', () => downloadIcs(booking));
  $('#guardar-pet').hidden = known;
  $('#guardar-pet').addEventListener('click', (ev) => {
    state.savePet({ id: state.newId('PET'), name: booking.pet, species: booking.especie, size: booking.porte, allergy: booking.alergia, photo: '', vaccines: [] });
    ev.target.hidden = true;
    toast(`${booking.pet} foi para Meus pets.`, { label: 'Ver', href: 'meus-pets.html' });
  });
  $('#sucesso .tick').innerHTML = icon('check');
  $('#sucesso h1').focus({ preventScroll: true });
  window.scrollTo({ top: 0 });
});
