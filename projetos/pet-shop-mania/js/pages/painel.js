/* Painel da equipe: agenda da semana com arrastar e soltar (ou setas do teclado) e indicadores. */
import { $, $$, esc, icon, initPage, money, plural, toast } from '../ui.js';
import { CLOSE, OPEN, SIZES, STEP, addDays, boardWeek, clock, duration, endOf, fits, iso, longDate, monday, names, parse, stats } from '../core.js';
import * as state from '../state.js';

const ROW = 30; // altura de cada meia hora, igual à do CSS
const board = $('#quadro');
const thisWeek = monday(iso(new Date()));
let week = thisWeek;
let list = [];

const short = (d, options) => parse(d).toLocaleDateString('pt-BR', options).replace('.', '');
const say = (text) => { $('#aviso').textContent = text; };
const find = (id) => list.find((b) => b.id === id);

/* Um atendimento do visitante não pode ir para o passado; os de exemplo podem, porque são fictícios */
const allowed = (b, date, start) =>
  date >= week && date <= addDays(week, 5) && fits(list, date, start, duration(b.services), { ignore: b.id, now: b.sample ? undefined : new Date() });

function place(b, date, start) {
  if (b.sample) state.setMoves({ ...state.moves(), [b.id]: { date, start } });
  else state.setBookings(state.bookings().map((x) => (x.id === b.id ? { ...x, date, start } : x)));
}
function move(b, date, start) {
  if (date === b.date && start === b.start) return false;
  if (!allowed(b, date, start)) { say(`${b.pet} não cabe nesse horário.`); return false; }
  const before = { date: b.date, start: b.start };
  place(b, date, start);
  const text = `${b.pet} foi para ${parse(date).toLocaleDateString('pt-BR', { weekday: 'long' })}, ${clock(start)}.`;
  toast(text, { label: 'Desfazer', run: () => place(b, before.date, before.start) });
  return true;
}

/* ---------- Desenho ---------- */
function drawBoard() {
  const hours = Array.from({ length: (CLOSE - OPEN) / 60 + 1 }, (_, i) => OPEN + i * 60);
  board.innerHTML = `<div class="hours" aria-hidden="true">${hours.map((h) => `<span style="top:${((h - OPEN) / STEP) * ROW}px">${clock(h)}</span>`).join('')}</div>` +
    Array.from({ length: 6 }, (_, i) => {
      const date = addDays(week, i);
      const own = list.filter((b) => b.date === date);
      return `<section class="day-col" data-day="${date}" aria-label="${longDate(date)}, ${plural(own.length, 'atendimento', 'atendimentos')}">
        <h3${date === iso(new Date()) ? ' aria-current="date"' : ''}>${short(date, { weekday: 'short' })} <b>${parse(date).getDate()}</b></h3>
        <div class="day-body">${own.map((b) => `<button type="button" class="block-item${b.sample ? '' : ' mine'}${endOf(b) - b.start <= STEP ? ' tiny' : ''}" data-id="${esc(b.id)}"
          style="top:${((b.start - OPEN) / STEP) * ROW}px;height:${((endOf(b) - b.start) / STEP) * ROW}px"
          aria-label="${esc(b.pet)}, ${names(b.services)}, ${clock(b.start)} a ${clock(endOf(b))}${b.sample ? '' : ', seu agendamento'}"><b>${esc(b.pet)}</b> <span>${names(b.services)}</span></button>`).join('')}</div></section>`;
    }).join('');
}

function drawStats() {
  const s = stats(list, week);
  const percent = `${Math.round(s.occupancy * 100)}%`;
  $('#numeros').innerHTML = [['Atendimentos', s.count], ['Receita prevista', money(s.revenue)], ['Valor médio', money(s.ticket)], ['Ocupação da agenda', percent]]
    .map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');

  const top = Math.max(...s.days.map((d) => d.revenue), 1);
  const whole = (n) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
  $('#g-receita').innerHTML = `<div class="columns">${s.days.map((d) => `<div class="column" data-tip="${longDate(d.date)}: ${money(d.revenue)}, ${plural(d.count, 'atendimento', 'atendimentos')}">
    <span class="value">${whole(d.revenue)}</span><span class="bar" style="height:${(d.revenue / top) * 150}px"></span><span class="axis">${short(d.date, { weekday: 'short' })}</span></div>`).join('')}</div>`;
  $('#t-receita').innerHTML = s.days.map((d) => `<tr><th scope="row">${longDate(d.date)}</th><td>${money(d.revenue)}</td><td>${d.count}</td></tr>`).join('');

  const most = Math.max(...s.services.map((x) => x.count), 1);
  $('#g-servicos').innerHTML = `<div class="bars">${s.services.map((x) => `<div class="bar-row" data-tip="${x.name}: ${plural(x.count, 'vez', 'vezes')} na semana"><span>${x.name}</span><span class="track"><span class="bar" style="width:${(x.count / most) * 100}%"></span></span><b>${x.count}</b></div>`).join('')}</div>`;
}

function draw() {
  const focused = document.activeElement?.dataset?.id;
  list = boardWeek(week, state.bookings(), state.moves());
  $('#semana').textContent = `${short(week, { day: 'numeric', month: 'short' })} a ${short(addDays(week, 5), { day: 'numeric', month: 'short', year: 'numeric' })}`;
  $('#hoje').disabled = week === thisWeek;
  $('#restaurar').hidden = !Object.keys(state.moves()).length;
  drawBoard();
  drawStats();
  if (focused) $(`[data-id="${CSS.escape(focused)}"]`, board)?.focus();
}

/* ---------- Detalhes ---------- */
function details(b) {
  const rows = [['Serviços', names(b.services)], ['Quando', `${longDate(b.date)}, ${clock(b.start)} a ${clock(endOf(b))}`], ['Porte', SIZES[b.porte].name],
    b.alergia && ['Alergia', b.alergia], b.endereco && ['Buscar em', b.endereco], b.tutor && ['Tutor', b.tutor], ['Valor', money(b.total)]].filter(Boolean);
  $('#detalhe-titulo').textContent = b.pet;
  $('#detalhe-corpo').innerHTML = `<dl>${rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
    <p class="hint">${b.sample ? 'Atendimento de exemplo.' : `Seu agendamento, código ${esc(b.id)}. <a href="agendamento.html?remarcar=${encodeURIComponent(b.id)}">Remarcar</a>`}</p>`;
  $('#detalhe').showModal();
}

/* ---------- Arrastar ---------- */
let drag = null;
function targetAt(x, y) {
  const column = $$('.day-col', board).find((c) => { const r = c.getBoundingClientRect(); return x >= r.left && x < r.right; });
  if (!column) return null;
  const body = $('.day-body', column);
  const start = OPEN + Math.round((y - drag.offset - body.getBoundingClientRect().top) / ROW) * STEP;
  return { body, date: column.dataset.day, start: Math.max(OPEN, Math.min(start, CLOSE - drag.size)) };
}
function stopDrag() {
  drag.ghost?.remove();
  drag.el.classList.remove('dragging');
  drag = null;
}
board.addEventListener('pointerdown', (e) => {
  const item = e.target.closest('.block-item');
  if (!item || e.button) return;
  const booking = find(item.dataset.id);
  drag = { el: item, booking, x: e.clientX, y: e.clientY, offset: e.clientY - item.getBoundingClientRect().top, size: endOf(booking) - booking.start };
  item.setPointerCapture(e.pointerId);
});
board.addEventListener('pointermove', (e) => {
  if (!drag) return;
  if (!drag.ghost) {
    if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 6) return;
    drag.ghost = Object.assign(document.createElement('div'), { className: 'drop' });
    drag.ghost.style.height = `${(drag.size / STEP) * ROW}px`;
    drag.el.classList.add('dragging');
  }
  drag.el.style.translate = `${e.clientX - drag.x}px ${e.clientY - drag.y}px`;
  const to = targetAt(e.clientX, e.clientY);
  drag.to = to;
  if (!to) { drag.ghost.remove(); return; }
  drag.ghost.style.top = `${((to.start - OPEN) / STEP) * ROW}px`;
  drag.ghost.classList.toggle('bad', !allowed(drag.booking, to.date, to.start));
  drag.ghost.textContent = clock(to.start);
  if (drag.ghost.parentElement !== to.body) to.body.append(drag.ghost);
});
board.addEventListener('pointerup', () => {
  if (!drag) return;
  const { el, booking, ghost, to } = drag;
  stopDrag();
  if (!ghost) { details(booking); return; }
  if (!to || !move(booking, to.date, to.start)) {
    el.style.translate = '';
    if (to && (to.date !== booking.date || to.start !== booking.start)) toast('Não cabe nesse horário.');
  }
});
board.addEventListener('pointercancel', () => { if (drag) { drag.el.style.translate = ''; stopDrag(); } });
board.addEventListener('keydown', (e) => {
  const item = e.target.closest('.block-item');
  if (!item) return;
  if (e.key === 'Escape' && drag) { drag.el.style.translate = ''; stopDrag(); return; }
  const b = find(item.dataset.id);
  const [days, minutes] = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -STEP], ArrowDown: [0, STEP] }[e.key] || [];
  if (days !== undefined) { e.preventDefault(); move(b, addDays(b.date, days), b.start + minutes); }
  if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); details(b); }
});
// Cliques de leitores de tela não passam pelos eventos de ponteiro
board.addEventListener('click', (e) => {
  const item = e.target.closest('.block-item');
  if (item && e.detail === 0 && !$('#detalhe').open) details(find(item.dataset.id));
});

/* ---------- Dica dos gráficos ---------- */
const tip = $('#dica');
$('#graficos').addEventListener('pointermove', (e) => {
  const mark = e.target.closest('[data-tip]');
  tip.hidden = !mark;
  if (!mark) return;
  tip.textContent = mark.dataset.tip;
  tip.style.left = `${Math.min(e.clientX + 14, innerWidth - tip.offsetWidth - 8)}px`;
  tip.style.top = `${e.clientY - tip.offsetHeight - 10}px`;
});
$('#graficos').addEventListener('pointerleave', () => { tip.hidden = true; });

$('#anterior').innerHTML = icon('left');
$('#proxima').innerHTML = icon('right');
$('#anterior').addEventListener('click', () => { week = addDays(week, -7); draw(); });
$('#proxima').addEventListener('click', () => { week = addDays(week, 7); draw(); });
$('#hoje').addEventListener('click', () => { week = thisWeek; draw(); });
$('#restaurar').addEventListener('click', () => { state.setMoves({}); toast('Os exemplos voltaram ao lugar.'); });
state.subscribe(draw);
draw();
initPage();
