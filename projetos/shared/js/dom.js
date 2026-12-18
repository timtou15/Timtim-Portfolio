/* Utilitários pequenos, sem estado, usados pelos dois sites. */
export const $ = (selector, root = document) => root.querySelector(selector);
export const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = (value) => String(value).replace(/[&<>"']/g, (c) => ESCAPES[c]);

export const money = (n) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
export const normalize = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
export const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

/* Armazenamento com prefixo, tolerante a modo privado, que avisa quem estiver ouvindo.
   Também reage a mudanças feitas em outra aba. */
export function createStorage(prefix) {
  const memory = new Map();
  const listeners = new Set();
  const notify = () => listeners.forEach((fn) => fn());
  window.addEventListener('storage', (e) => { if (!e.key || e.key.startsWith(prefix)) notify(); });
  return {
    read(key, fallback) {
      try {
        const value = JSON.parse(localStorage.getItem(prefix + key));
        return value ?? fallback;
      } catch {
        return memory.get(key) ?? fallback;
      }
    },
    /* Devolve false quando o navegador recusou guardar (cota cheia ou bloqueio). */
    write(key, value) {
      memory.set(key, value);
      let saved = true;
      try { localStorage.setItem(prefix + key, JSON.stringify(value)); } catch { saved = false; }
      notify();
      return saved;
    },
    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    }
  };
}

export function download(name, type, content) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const a = Object.assign(document.createElement('a'), { href: url, download: name });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
