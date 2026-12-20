/* Catálogo: busca, filtros com contagem, faixa de preço e ordem. Tudo fica na URL. */
import { $, $$, card, emptyState, esc, initPage, money, plural } from '../ui.js';
import { CATEGORIES, PRODUCTS } from '../products.js';
import { browse } from '../core.js';

const PAGE = 24;
const PRICES = [0, 100, 250, 500, 1000, 2500, 5000, 10000, 20000, 40000];
const LAST = PRICES.length - 1;
const form = $('#filtros');
const el = form.elements;
const grid = $('#catalogo');
let visible = PAGE;

function readForm() {
  const brands = $$('[name=marca]:checked', form).map((i) => i.value);
  const [from, to] = [Number(el.de.value), Number(el.ate.value)];
  return { q: el.busca.value.trim(), cat: el.categoria?.value || '', cond: el.condicao?.value || '', brands, min: PRICES[from], max: to === LAST ? 0 : PRICES[to], sort: el.ordem.value };
}
function readUrl() {
  const q = new URLSearchParams(location.search);
  const stop = (value, fallback) => { const i = PRICES.indexOf(Number(value)); return value && i >= 0 ? i : fallback; };
  return { q: q.get('busca') || '', cat: CATEGORIES[q.get('categoria')] ? q.get('categoria') : '', cond: ['novo', 'seminovo'].includes(q.get('condicao')) ? q.get('condicao') : '', brands: q.getAll('marca'),
    from: stop(q.get('min'), 0), to: stop(q.get('max'), LAST), sort: q.get('ordem') || '' };
}
function writeUrl(f) {
  const q = new URLSearchParams();
  if (f.q) q.set('busca', f.q);
  if (f.cat) q.set('categoria', f.cat);
  if (f.cond) q.set('condicao', f.cond);
  f.brands.forEach((b) => q.append('marca', b));
  if (f.min) q.set('min', f.min);
  if (f.max) q.set('max', f.max);
  if (f.sort) q.set('ordem', f.sort);
  history.replaceState(null, '', q.size ? `?${q}` : location.pathname);
}

function drawFacets(f, result) {
  const option = (type, name, value, label, count, checked) =>
    `<label class="facet${count || checked ? '' : ' off'}"><input type="${type}" name="${name}" value="${esc(value)}"${checked ? ' checked' : ''}> <span>${esc(label)}</span> <small>${count}</small></label>`;
  const all = Object.values(result.cats).reduce((a, b) => a + b, 0);
  $('#f-categorias').innerHTML = option('radio', 'categoria', '', 'Todas', all, !f.cat) +
    Object.entries(CATEGORIES).map(([k, v]) => option('radio', 'categoria', k, v, result.cats[k] || 0, f.cat === k)).join('');
  const conds = (result.conds.novo || 0) + (result.conds.seminovo || 0);
  $('#f-condicao').innerHTML = option('radio', 'condicao', '', 'Todos', conds, !f.cond) + option('radio', 'condicao', 'novo', 'Novos', result.conds.novo || 0, f.cond === 'novo') +
    option('radio', 'condicao', 'seminovo', 'Seminovos revisados', result.conds.seminovo || 0, f.cond === 'seminovo');
  const brands = [...new Set([...Object.keys(result.brands), ...f.brands])].sort((a, b) => a.localeCompare(b));
  $('#f-marcas').innerHTML = brands.map((b) => option('checkbox', 'marca', b, b, result.brands[b] || 0, f.brands.includes(b))).join('') || '<p class="tag">Nenhuma</p>';
}
function drawPrice() {
  const [from, to] = [Number(el.de.value), Number(el.ate.value)];
  const text = (i) => (i === LAST ? `${money(PRICES[LAST - 1])} ou mais` : money(PRICES[i]));
  el.de.setAttribute('aria-valuetext', text(from));
  el.ate.setAttribute('aria-valuetext', text(to));
  $('.range').style.cssText = `--de:${(from / LAST) * 100}%;--ate:${(to / LAST) * 100}%`;
  $('#f-preco').textContent = from === 0 && to === LAST ? 'Qualquer preço' : to === LAST ? `A partir de ${money(PRICES[from])}` : from === 0 ? `Até ${money(PRICES[to])}` : `${money(PRICES[from])} a ${money(PRICES[to])}`;
}

function draw(f = readForm()) {
  const result = browse(PRODUCTS, f, CATEGORIES);
  const focused = document.activeElement;
  const key = focused?.closest('#f-categorias, #f-condicao, #f-marcas') ? [focused.name, focused.value] : null;
  drawFacets(f, result);
  if (key) $$(`[name=${key[0]}]`, form).find((i) => i.value === key[1])?.focus();
  drawPrice();
  writeUrl(f);
  $('#contagem').textContent = plural(result.items.length, 'produto', 'produtos');
  $('#titulo').textContent = CATEGORIES[f.cat] || 'Produtos';
  grid.innerHTML = result.items.slice(0, visible).map(card).join('') ||
    emptyState('Nada encontrado', 'Tente outra palavra ou limpe os filtros.', '<button type="button" class="btn" data-clear>Limpar filtros</button>');
  const left = result.items.length - visible;
  $('#mais').hidden = left <= 0;
  $('#mais').textContent = `Mostrar mais ${Math.min(left, PAGE)}`;
  const active = [f.q, f.cat, f.cond, f.min || f.max, ...f.brands].filter(Boolean).length;
  $('#f-ativos').textContent = active ? `(${active})` : '';
}

form.addEventListener('input', (e) => {
  // Uma alça da faixa de preço nunca passa pela outra
  if (e.target === el.de && Number(el.de.value) >= Number(el.ate.value)) el.de.value = Number(el.ate.value) - 1;
  if (e.target === el.ate && Number(el.ate.value) <= Number(el.de.value)) el.ate.value = Number(el.de.value) + 1;
  visible = PAGE;
  draw();
});
form.addEventListener('submit', (e) => e.preventDefault());
document.addEventListener('click', (e) => {
  if (!e.target.closest('[data-clear]')) return;
  el.busca.value = '';
  el.ordem.value = '';
  el.de.value = 0;
  el.ate.value = LAST;
  visible = PAGE;
  draw({ q: '', cat: '', cond: '', brands: [], min: 0, max: 0, sort: '' });
});
$('#mais').addEventListener('click', () => {
  const first = visible;
  visible += PAGE;
  draw();
  $$('.product-link', grid)[first]?.focus();
});

const url = readUrl();
el.busca.value = url.q;
el.ordem.value = url.sort;
if (el.ordem.selectedIndex < 0) el.ordem.value = '';
el.de.value = Math.min(url.from, LAST - 1);
el.ate.value = Math.max(url.to, Number(el.de.value) + 1);
$('#painel-filtros').open = matchMedia('(min-width: 1021px)').matches;
draw({ ...readForm(), cat: url.cat, cond: url.cond, brands: url.brands.filter((b) => PRODUCTS.some((p) => p.brand === b)) });
initPage();
