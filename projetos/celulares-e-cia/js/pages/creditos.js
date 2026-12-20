/* Créditos: cada foto real do catálogo, com autor, licença e link para a página original. */
import { $, creditLine, esc, img, initPage } from '../ui.js';
import { CATEGORIES, PRODUCTS } from '../products.js';
import { CREDITS } from '../creditos.js';

const groups = Object.entries(CATEGORIES)
  .map(([cat, label]) => [label, PRODUCTS.filter((p) => p.cat === cat).flatMap((p) => p.images.filter((i) => i.startsWith('pecas/')).map((i, n) => ({ p, i, n })))])
  .filter(([, list]) => list.length);

$('#total-fotos').textContent = Object.keys(CREDITS).length;
$('#creditos').innerHTML = groups.map(([label, list]) => `
  <section><h2>${esc(label)}</h2><ul class="credits">${list.map(({ p, i, n }) => `
    <li><img src="${img(i)}" alt="" width="64" height="64" loading="lazy"><div><a href="produto.html?id=${p.id}">${esc(p.name)}</a>${n ? ` <small>(foto ${n + 1})</small>` : ''}<p class="tag">${creditLine(i)}</p></div></li>`).join('')}
  </ul></section>`).join('');
initPage();
