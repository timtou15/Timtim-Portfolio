import { $ } from '../../../shared/js/dom.js';
import { parseReference } from '../core.js';
import { l, start } from '../ui.js';

start();
/* O formulário funciona sem script (abre verifier.html?ref=…). Aqui só barramos o que com certeza não é uma referência. */
$('#recherche').addEventListener('submit', (e) => {
  const input = e.target.elements.ref;
  if (parseReference(input.value)) return;
  e.preventDefault();
  $('#erreur-ref').textContent = l('Référence non reconnue. Essayez RBJ-2-1 ou VS-3.', 'Reference not recognised. Try RBJ-2-1 or VS-3.', 'Referência não reconhecida. Tente RBJ-2-1 ou VS-3.');
  input.setAttribute('aria-invalid', 'true');
  input.focus();
});
