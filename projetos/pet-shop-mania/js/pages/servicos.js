/* Filtro por tipo de serviço, guardado na URL. */
import { $$, initPage } from '../ui.js';

const buttons = $$('[data-filter]');
function apply(group) {
  buttons.forEach((b) => b.setAttribute('aria-pressed', b.dataset.filter === group));
  $$('.service').forEach((s) => { s.hidden = Boolean(group) && s.dataset.group !== group; });
  history.replaceState(null, '', (group ? `?tipo=${group}` : location.pathname) + location.hash);
}
buttons.forEach((b) => b.addEventListener('click', () => {
  const run = () => apply(b.dataset.filter);
  if (document.startViewTransition) document.startViewTransition(run); else run();
}));
const wanted = new URLSearchParams(location.search).get('tipo') || '';
apply(buttons.some((b) => b.dataset.filter === wanted) ? wanted : '');
initPage();
