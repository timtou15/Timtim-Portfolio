/* Horários marcados: remarcar, levar para a agenda do celular ou cancelar (com desfazer). */
import { $, downloadIcs, esc, initPage, money, toast } from '../ui.js';
import { clock, endOf, iso, longDate, minutesOf, names, parse } from '../core.js';
import * as state from '../state.js';

const list = $('#lista');
const card = (b, upcoming) => `
  <article class="booking" data-id="${esc(b.id)}">
    <div class="when"><b>${parse(b.date).getDate()}</b><span>${parse(b.date).toLocaleDateString('pt-BR', { month: 'short' })}</span></div>
    <div class="what"><h3>${esc(b.pet)}: ${names(b.services)}</h3>
      <p>${longDate(b.date)}, ${clock(b.start)} a ${clock(endOf(b))}, ${money(b.total)}</p>
      ${b.alergia ? `<p>Alergia: ${esc(b.alergia)}</p>` : ''}<p class="hint">Código ${esc(b.id)}</p></div>
    <div class="row">${upcoming ? `<a class="btn small" href="agendamento.html?remarcar=${encodeURIComponent(b.id)}">Remarcar</a><button type="button" class="btn ghost small" data-ics>Pôr na agenda</button>` : ''}
      <button type="button" class="btn danger small" data-del>${upcoming ? 'Cancelar' : 'Remover'}</button></div>
  </article>`;

function draw() {
  const now = new Date();
  const passed = (b) => b.date < iso(now) || (b.date === iso(now) && b.start < minutesOf(now));
  const all = state.bookings().sort((a, b) => a.date.localeCompare(b.date) || a.start - b.start);
  const next = all.filter((b) => !passed(b));
  const past = all.filter(passed).reverse();
  list.innerHTML = all.length
    ? (next.length ? `<h2>Próximos</h2>${next.map((b) => card(b, true)).join('')}` : '') + (past.length ? `<h2>Anteriores</h2>${past.map((b) => card(b, false)).join('')}` : '')
    : '<div class="empty"><h2>Nenhum horário marcado</h2><p>Quando você agendar, ele aparece aqui para remarcar ou cancelar.</p><a class="btn" href="agendamento.html">Agendar horário</a></div>';
}
list.addEventListener('click', (e) => {
  const b = state.bookings().find((x) => x.id === e.target.closest('[data-id]')?.dataset.id);
  if (!b) return;
  if (e.target.closest('[data-ics]')) downloadIcs(b);
  if (e.target.closest('[data-del]')) {
    state.setBookings(state.bookings().filter((x) => x.id !== b.id));
    toast(`Horário de ${b.pet} removido.`, { label: 'Desfazer', run: () => state.saveBooking(b) });
  }
});
state.subscribe(draw);
draw();
initPage();
