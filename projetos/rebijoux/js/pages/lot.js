import { $ } from '../../../shared/js/dom.js';
import { fineGold } from '../core.js';
import { decimal, l, start } from '../ui.js';

start();
const form = $('#calcul');
const { poids, titre } = form.elements;

function update() {
  const grams = Number(poids.value.replace(',', '.'));
  const valid = grams > 0 && grams <= 5000;
  poids.setAttribute('aria-invalid', !valid);
  $('#or-fin').textContent = valid ? `${decimal(fineGold(grams, Number(titre.value)))} g` : '…';
  $('#or-note').textContent = valid ? l('d’or pur, avant les pertes de la fonte', 'of pure gold, before melting losses', 'de ouro puro, antes das perdas da fundição')
    : l('Indiquez un poids entre 0 et 5 000 g.', 'Enter a weight between 0 and 5,000 g.', 'Informe um peso entre 0 e 5.000 g.');
}
form.addEventListener('input', update);
form.addEventListener('submit', (e) => e.preventDefault());
update();
