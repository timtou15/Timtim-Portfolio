/* Calendário de mês acessível: setas andam por dia e semana, Home e End pela semana, PageUp e PageDown por mês.
   status(date) devolve 'livre', 'lotado', 'fechado' ou 'fora'. */
import { $, icon } from './ui.js';
import { addDays, iso, longDate, monthGrid, parse } from './core.js';

const WEEK = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];
const NOTES = { lotado: ', sem horário livre', fechado: ', fechado', fora: ', indisponível' };

export function createCalendar(box, { status, onPick }) {
  let selected = '';
  let cursor = iso(new Date()); // dia que recebe o foco do teclado
  const today = cursor;

  function draw(focus) {
    const at = parse(cursor);
    const [year, month] = [at.getFullYear(), at.getMonth()];
    const title = at.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
    const hasPrevious = iso(new Date(year, month, 1)) > today;
    const hasNext = status(iso(new Date(year, month + 1, 1)), true) !== 'fora';
    box.innerHTML = `
      <div class="cal-head"><button type="button" data-month="-1" aria-label="Mês anterior"${hasPrevious ? '' : ' disabled'}>${icon('left')}</button>
        <h3 aria-live="polite">${title}</h3><button type="button" data-month="1" aria-label="Próximo mês"${hasNext ? '' : ' disabled'}>${icon('right')}</button></div>
      <table role="grid" aria-label="${title}"><thead><tr>${WEEK.map((d) => `<th scope="col"><abbr title="${d}">${d.slice(0, 3)}</abbr></th>`).join('')}</tr></thead>
      <tbody>${monthGrid(year, month).map((week) => `<tr>${week.map((date) => {
        if (!date) return '<td></td>';
        const s = status(date);
        return `<td role="gridcell" aria-selected="${date === selected}"><button type="button" class="day ${s}" data-date="${date}" tabindex="${date === cursor ? 0 : -1}"${s === 'livre' ? '' : ' aria-disabled="true"'}${date === today ? ' aria-current="date"' : ''} aria-label="${longDate(date)}${NOTES[s] || ''}">${parse(date).getDate()}</button></td>`;
      }).join('')}</tr>`).join('')}</tbody></table>
      <p class="cal-key"><span class="livre">Livre</span><span class="lotado">Lotado</span><span class="fechado">Fechado</span></p>`;
    if (focus) $(`[data-date="${cursor}"]`, box).focus();
  }

  function shiftMonth(n, focus) {
    const d = parse(cursor);
    const target = new Date(d.getFullYear(), d.getMonth() + n, 1);
    const last = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();
    target.setDate(Math.min(d.getDate(), last));
    cursor = iso(target) < today ? today : iso(target);
    draw(focus);
  }

  box.addEventListener('click', (e) => {
    const month = e.target.closest('[data-month]')?.dataset.month;
    if (month) {
      shiftMonth(Number(month));
      ($(`[data-month="${month}"]:not(:disabled)`, box) || $(`[data-date="${cursor}"]`, box)).focus();
      return;
    }
    const day = e.target.closest('[data-date]');
    if (!day || day.hasAttribute('aria-disabled')) return;
    selected = cursor = day.dataset.date;
    draw(true);
    onPick(selected);
  });
  box.addEventListener('keydown', (e) => {
    if (!e.target.closest('[data-date]')) return;
    const weekday = parse(cursor).getDay();
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7, Home: -weekday, End: 6 - weekday }[e.key];
    if (step !== undefined) {
      e.preventDefault();
      const next = addDays(cursor, step);
      cursor = next < today ? today : next;
      draw(true);
    }
    if (e.key === 'PageUp' || e.key === 'PageDown') { e.preventDefault(); shiftMonth(e.key === 'PageUp' ? -1 : 1, true); }
  });

  return {
    refresh: () => draw(),
    select(date) { selected = date; if (date && date >= today) cursor = date; draw(); }
  };
}
