import { $, $$ } from '../../../shared/js/dom.js';
import { toast } from '../../../shared/js/shell.js';
import { RING } from '../core.js';
import { l, ringReference, runVerification, showSeal, start, verifyUrl } from '../ui.js';

start();

$$('[data-photo]').forEach((button) => button.addEventListener('click', () => {
  $$('[data-photo]').forEach((b) => b.setAttribute('aria-pressed', b === button));
  const main = $('#photo');
  main.src = button.dataset.photo;
  main.alt = button.dataset.alt;
}));

$('#verifier').addEventListener('click', async (e) => {
  const button = e.currentTarget;
  button.disabled = true;
  await runVerification($('#resultat'), RING);
  button.disabled = false;
  button.textContent = l('Vérifier à nouveau', 'Check again', 'Verificar de novo');
});

showSeal($('#sceau'));

$('#partager').addEventListener('click', async () => {
  const url = verifyUrl(ringReference);
  if (navigator.share) {
    try { await navigator.share({ title: document.title, url }); return; } catch (e) { if (e.name === 'AbortError') return; }
  }
  try {
    await navigator.clipboard.writeText(url);
    toast(l('Lien de vérification copié.', 'Verification link copied.', 'Link de verificação copiado.'));
  } catch { toast(url); }
});
