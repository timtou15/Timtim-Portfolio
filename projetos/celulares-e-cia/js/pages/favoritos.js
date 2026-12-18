/* Produtos guardados pelo visitante. */
import { $, card, emptyState, initPage } from '../ui.js';
import { favorites, product, subscribe } from '../state.js';

const box = $('#favoritos');
const draw = () => {
  const list = favorites().map(product);
  box.innerHTML = list.length ? `<div class="grid">${list.map(card).join('')}</div>`
    : emptyState('Nenhum favorito ainda', 'Toque no coração de um produto para guardar aqui.');
};
subscribe(draw);
draw();
initPage();
