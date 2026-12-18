/* Início: vitrines por categoria e vistos recentemente. */
import { $, $$, card, initPage } from '../ui.js';
import { PRODUCTS } from '../products.js';
import { product, recent } from '../state.js';

$$('[data-shelf]').forEach((box) => {
  box.innerHTML = PRODUCTS.filter((p) => p.cat === box.dataset.shelf).slice(0, 4).map(card).join('');
});
const seen = recent().slice(0, 4).map(product);
if (seen.length) {
  $('#vistos .grid').innerHTML = seen.map(card).join('');
  $('#vistos').hidden = false;
}
initPage();
