/* Comportamentos comuns a todas as páginas: menu, tema, avisos, diálogos e uso offline. */
import { $, $$ } from './dom.js';

/* Textos falados por leitores de tela. Um site em outro idioma passa os seus em initShell({ labels }). */
let labels = { open: 'Abrir menu', close: 'Fechar menu', light: 'Usar tema claro', dark: 'Usar tema escuro' };

let toastTimer;
/* toast('Removido.', { label: 'Desfazer', run: fn }) ou { label: 'Ver', href: 'x.html' } */
export function toast(message, action) {
  const box = $('#toast');
  const text = document.createElement('span');
  text.textContent = message;
  box.replaceChildren(text);
  if (action) {
    const el = document.createElement(action.href ? 'a' : 'button');
    el.textContent = action.label;
    if (action.href) el.href = action.href;
    else { el.type = 'button'; el.addEventListener('click', () => { action.run(); box.classList.remove('show'); }); }
    box.append(el);
  }
  box.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => box.classList.remove('show'), action ? 6000 : 3500);
}

function initMenu() {
  const button = $('.menu-btn');
  const menu = $('#menu');
  const set = (open) => {
    button.setAttribute('aria-expanded', open);
    button.setAttribute('aria-label', open ? labels.close : labels.open);
    menu.classList.toggle('open', open);
  };
  button.addEventListener('click', () => set(!menu.classList.contains('open')));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menu.classList.contains('open')) { set(false); button.focus(); }
  });
  document.addEventListener('click', (e) => {
    if (menu.classList.contains('open') && !e.target.closest('.site-header')) set(false);
  });
}

export function toggleTheme() {
  const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = next;
  try { localStorage.setItem('tema', next); } catch { /* vale só nesta página */ }
  paintThemeButton();
}
function paintThemeButton() {
  const dark = document.documentElement.dataset.theme === 'dark';
  $$('[data-theme-toggle]').forEach((b) => b.setAttribute('aria-label', dark ? labels.light : labels.dark));
}

/* Clique fora ou em [data-close] fecha qualquer <dialog>. O foco volta sozinho. */
function initDialogs() {
  document.addEventListener('click', (e) => {
    const dialog = e.target.closest('dialog');
    if (dialog && (e.target === dialog || e.target.closest('[data-close]'))) dialog.close();
  });
}

function initOffline(worker) {
  const note = $('#offline');
  const paint = () => { note.hidden = navigator.onLine; };
  window.addEventListener('online', paint);
  window.addEventListener('offline', paint);
  paint();
  if ('serviceWorker' in navigator) {
    // Espera a pessoa começar a usar o site, para não disputar rede com a página que ela abrir em seguida
    const register = () => navigator.serviceWorker.register(worker).catch(() => { /* o site funciona sem ele */ });
    window.addEventListener('load', () => setTimeout(register, 3000));
  }
}

export function initShell(options = {}) {
  labels = { ...labels, ...options.labels };
  initMenu();
  initDialogs();
  initOffline(options.worker ?? 'sw.js');
  paintThemeButton();
  $$('[data-theme-toggle]').forEach((b) => b.addEventListener('click', toggleTheme));
}
