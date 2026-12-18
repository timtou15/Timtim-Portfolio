/* Estado do visitante, guardado só no navegador dele. */
import { createStorage } from '../../shared/js/dom.js';
import { PRODUCTS } from './products.js';
import * as core from './core.js';

const storage = createStorage('celularesecia:');
export const { subscribe } = storage;

const byId = new Map(PRODUCTS.map((p) => [p.id, p]));
export const product = (id) => byId.get(id);

/* Lê uma lista de ids e descarta o que não existe mais no catálogo. */
const ids = (key) => { const v = storage.read(key, []); return Array.isArray(v) ? v.filter((id) => byId.has(id)) : []; };

/* Carrinho: { id: quantidade } */
export function cart() {
  const raw = storage.read('carrinho', {});
  return Object.entries(raw && typeof raw === 'object' ? raw : {})
    .filter(([id, q]) => byId.has(id) && Number.isInteger(q) && q > 0)
    .map(([id, qty]) => ({ product: byId.get(id), qty: Math.min(qty, core.MAX_QTY) }));
}
export const cartCount = () => cart().reduce((t, l) => t + l.qty, 0);
export const qtyOf = (id) => cart().find((l) => l.product.id === id)?.qty || 0;
export function setQty(id, qty) {
  const next = Object.fromEntries(cart().map((l) => [l.product.id, l.qty]));
  if (qty > 0) next[id] = Math.min(Math.floor(qty), core.MAX_QTY); else delete next[id];
  storage.write('carrinho', next);
}
export const add = (id, qty = 1) => setQty(id, qtyOf(id) + qty);
export const totals = (payment) => core.totals(cart(), storage.read('cupom', ''), payment);

export function applyCoupon(code) {
  const c = code.trim().toUpperCase();
  if (!Object.hasOwn(core.COUPONS, c)) return null;
  storage.write('cupom', c);
  return core.COUPONS[c];
}
export const removeCoupon = () => storage.write('cupom', '');

export const favorites = () => ids('favoritos');
export function toggleFavorite(id) {
  const list = favorites();
  const on = !list.includes(id);
  storage.write('favoritos', on ? [...list, id] : list.filter((x) => x !== id));
  return on;
}

export const MAX_COMPARE = 4;
export const compared = () => ids('comparar').slice(0, MAX_COMPARE);
export const setCompared = (list) => storage.write('comparar', list.slice(0, MAX_COMPARE));

export const recent = () => ids('vistos');
export const markSeen = (id) => storage.write('vistos', [id, ...recent().filter((x) => x !== id)].slice(0, 9));

export const reviews = (id) => storage.read('avaliacoes', {})[id] || [];
export function setReviews(id, list) {
  storage.write('avaliacoes', { ...storage.read('avaliacoes', {}), [id]: list });
}

export const orders = () => storage.read('pedidos', []);
export const setOrders = (list) => storage.write('pedidos', list);
export function placeOrder(customer, payment) {
  const t = totals(payment);
  if (!t.lines.length) return null;
  const order = {
    id: `CC-${Date.now().toString(36).toUpperCase()}`, date: new Date().toISOString(), customer, payment, total: t.total,
    items: t.lines.map((l) => ({ id: l.product.id, name: l.product.name, qty: l.qty, price: l.product.price }))
  };
  setOrders([order, ...orders()]);
  storage.write('carrinho', {});
  storage.write('cupom', '');
  return order;
}
