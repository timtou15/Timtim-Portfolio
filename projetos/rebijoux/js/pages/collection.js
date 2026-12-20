import { $, $$ } from '../../../shared/js/dom.js';
import { findPiece, photo } from '../collection.js';
import { l, pick, start, up } from '../ui.js';

start();
const dialog = $('#fiche-bijou');
const src = (p, view) => `${up}images/${photo(p, view)}`;

function open(ref) {
  const p = findPiece(ref);
  if (!p) return;
  const rows = [[l('Métal', 'Metal', 'Metal'), pick(p.metal)], [l('Pierres', 'Stones', 'Pedras'), pick(p.stones)], [l('Fiche', 'Record', 'Ficha'), p.ref]];
  dialog.innerHTML = `<button type="button" class="round close" data-close aria-label="${l('Fermer', 'Close', 'Fechar')}">✕</button>
    <div class="jewel-photos"><img src="${src(p, 'a')}" alt="${p.name}" width="${p.sizes[0][0]}" height="${p.sizes[0][1]}"><img class="full" src="${src(p, 'b')}" alt="${l('Autre vue', 'Another view', 'Outra vista')}" width="${p.sizes[1][0]}" height="${p.sizes[1][1]}"></div>
    <div class="jewel-text"><h2 id="bijou-nom">${p.name}</h2><p>${pick(p.story)}</p>
      <dl>${rows.filter(([, v]) => v).map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
      <div class="row"><a class="btn" href="verifier.html?ref=${p.ref}">${l('Vérifier la fiche', 'Check the record', 'Conferir a ficha')}</a><a class="btn ghost" href="${p.url}" target="_blank" rel="noopener">${l('Voir à l’atelier', 'See at the workshop', 'Ver no ateliê')}</a></div></div>`;
  dialog.showModal();
  dialog.scrollTop = 0;
}
$('#bijoux').addEventListener('click', (e) => {
  const link = e.target.closest('[data-open]');
  if (!link || e.ctrlKey || e.metaKey || e.shiftKey) return;
  e.preventDefault();
  history.replaceState(null, '', `#${link.dataset.open}`);
  open(link.dataset.open);
});
dialog.addEventListener('close', () => history.replaceState(null, '', location.pathname));
// O endereço com #VS-3 abre a joia direto, para dar para compartilhar
const fromHash = () => { if (!dialog.open) open(location.hash.slice(1)); };
window.addEventListener('hashchange', fromHash);
fromHash();

$$('[data-filter]').forEach((button) => button.addEventListener('click', () => {
  $$('[data-filter]').forEach((b) => b.setAttribute('aria-pressed', b === button));
  $$('#bijoux > li').forEach((li) => { li.hidden = Boolean(button.dataset.filter) && li.dataset.kind !== button.dataset.filter; });
}));
