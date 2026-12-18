/* O que se repete entre as páginas do pet shop. */
import { $, $$, download, esc, money, plural } from '../../shared/js/dom.js';
import { initShell, toast } from '../../shared/js/shell.js';
import { ics, openNow } from './core.js';
import { icon } from './icons.js';

export { $, $$, esc, money, plural, toast, icon };

export const downloadIcs = (b) => download(`pet-shop-mania-${b.date}.ics`, 'text/calendar', ics(b, new Date()));

export const avatar = (pet) => (pet.photo
  ? `<img class="avatar" src="${esc(pet.photo)}" alt="" width="72" height="72">`
  : `<span class="avatar">${icon('paw')}</span>`);

export function setError(form, name, message) {
  const box = $(`[data-error="${name}"]`, form);
  if (box) box.textContent = message;
  form.elements[name]?.setAttribute?.('aria-invalid', Boolean(message));
}

export function initPage() {
  initShell();
  const status = openNow(new Date());
  $$('[data-open]').forEach((el) => {
    el.textContent = status.text;
    el.classList.toggle('is-open', status.open);
  });
}
