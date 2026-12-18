/* Comparador: a lista fica na URL, então dá para compartilhar o link. */
import { $, emptyState, esc, icon, img, initPage, money, toast } from '../ui.js';
import { compareRows } from '../core.js';
import * as state from '../state.js';

const box = $('#comparador');
const onlyDiff = $('#so-diferencas');
const shared = (new URLSearchParams(location.search).get('ids') || '').split(',').filter(state.product);
if (shared.length) state.setCompared([...new Set(shared)]);

function draw() {
  const list = state.compared().map(state.product);
  history.replaceState(null, '', list.length ? `?ids=${list.map((p) => p.id).join(',')}` : location.pathname);
  $('#opcoes').hidden = list.length < 2;
  if (!list.length) { box.innerHTML = emptyState('Nada para comparar ainda', 'Toque no ícone da balança em até quatro produtos.'); return; }
  const cheapest = Math.min(...list.map((p) => p.price));
  const rows = compareRows(list).filter((r) => !onlyDiff.checked || !r.same);
  box.innerHTML = `<div class="table-scroll" tabindex="0" role="region" aria-label="Comparação"><table class="compare">
    <thead><tr><td></td>${list.map((p) => `<th scope="col"><button type="button" class="icon-btn plain" data-compare="${p.id}" aria-label="Tirar ${esc(p.name)}">${icon('close')}</button>
      <a href="produto.html?id=${p.id}"><span class="thumb"><img src="${img(p.images[0])}" alt="" width="180" height="180"></span>${esc(p.name)}</a></th>`).join('')}</tr></thead>
    <tbody><tr><th scope="row">Preço</th>${list.map((p) => `<td><b class="price">${money(p.price)}</b>${list.length > 1 && p.price === cheapest ? '<span class="badge">Menor preço</span>' : ''}</td>`).join('')}</tr>
    ${rows.map((r) => `<tr class="${r.same ? '' : 'diff'}"><th scope="row">${esc(r.label)}</th>${r.values.map((v) => `<td>${v ? esc(v) : '<span class="tag">Não se aplica</span>'}</td>`).join('')}</tr>`).join('')}
    <tr><td></td>${list.map((p) => `<td><button type="button" class="btn small" data-add="${p.id}">Adicionar</button></td>`).join('')}</tr></tbody></table></div>`;
}
onlyDiff.addEventListener('change', draw);
$('#copiar').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(location.href); toast('Link copiado.'); } catch { toast('Copie o endereço na barra do navegador.'); }
});
state.subscribe(draw);
draw();
initPage();
