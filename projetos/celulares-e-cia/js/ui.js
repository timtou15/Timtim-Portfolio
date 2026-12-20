/* Interface presente em todas as páginas: cartões, carrinho lateral, busca rápida e barra do comparador. */
import { $, $$, esc, money, plural } from '../../shared/js/dom.js';
import { initShell, toast, toggleTheme } from '../../shared/js/shell.js';
import { CATEGORIES, PRODUCTS } from './products.js';
import { MAX_QTY, search } from './core.js';
import * as state from './state.js';
import { icon } from './icons.js';
import { CREDITS, LICENSES } from './creditos.js';

export { $, $$, esc, money, plural, toast, icon };

export const img = (name) => `images/${name.includes('.') ? name : `${name}.webp`}`;

/* Crédito de uma foto do Commons, ou null para fotos das marcas e ilustrações */
export function credit(name) {
  const c = CREDITS[name.replace(/^pecas\//, '')];
  if (!name.startsWith('pecas/') || !c) return null;
  const [author, license, source] = c;
  return { author, license, source, licenseUrl: LICENSES[license] || '' };
}
export const creditLine = (name) => {
  const c = credit(name);
  return c ? `Foto: <a href="${c.source}" target="_blank" rel="noopener">${esc(c.author)}</a>, ${c.licenseUrl ? `<a href="${c.licenseUrl}" target="_blank" rel="noopener license">${esc(c.license)}</a>` : esc(c.license === 'Public domain' ? 'domínio público' : c.license)}, via Wikimedia Commons` : '';
};

export const card = (p) => `
  <article class="product">
    <button type="button" class="fav" data-fav="${p.id}" aria-pressed="${state.favorites().includes(p.id)}" aria-label="Favoritar ${esc(p.name)}">${icon('heart')}</button>
    <a class="product-link" href="produto.html?id=${p.id}">
      <span class="thumb">${p.cond ? `<span class="badge">${p.cond}</span>` : ''}<img src="${img(p.images[0])}" alt="" width="300" height="300" loading="lazy"></span>
      <h3>${esc(p.name)}</h3>
    </a>
    <p class="tag">${esc(p.tag)}</p>
    <p class="price">${money(p.price)}</p>
    <p class="parcel">12x de ${money(p.price / 12)} sem juros</p>
    <div class="card-actions">
      <button type="button" class="btn" data-add="${p.id}" aria-label="Adicionar ${esc(p.name)} ao carrinho">Adicionar</button>
      <button type="button" class="icon-btn" data-compare="${p.id}" aria-pressed="${state.compared().includes(p.id)}" aria-label="Comparar ${esc(p.name)}" title="Comparar">${icon('compare')}</button>
    </div>
  </article>`;

export const emptyState = (title, text, action = '<a class="btn" href="produtos.html">Ver produtos</a>', tag = 'h2') =>
  `<div class="empty"><${tag}>${title}</${tag}><p>${text}</p>${action}</div>`;

/* Linhas de valores, iguais no carrinho, no carrinho lateral e na finalização */
export const summary = (t) => [
  ['Subtotal', money(t.subtotal)],
  t.promo && ['Leve 3, pague 2', `− ${money(t.promo)}`],
  t.coupon && [`Cupom ${t.code}`, `− ${money(t.coupon)}`],
  t.pix && ['Desconto no Pix', `− ${money(t.pix)}`],
  ['Frete', t.shipping ? money(t.shipping) : 'Grátis']
].filter(Boolean).map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('') +
  `<div class="sum"><dt>Total</dt><dd>${money(t.total)}</dd></div>`;

export const cartLine = ({ product: p, qty }) => `
  <li data-id="${p.id}">
    <a class="line-img" href="produto.html?id=${p.id}" tabindex="-1" aria-hidden="true"><img src="${img(p.images[0])}" alt="" width="96" height="96"></a>
    <div class="line-info"><h3><a href="produto.html?id=${p.id}">${esc(p.name)}</a></h3><p class="tag">${money(p.price)} cada</p>
      <div class="qty">
        <button type="button" data-step="-1" aria-label="Diminuir quantidade de ${esc(p.name)}">−</button>
        <input type="number" min="0" max="${MAX_QTY}" value="${qty}" inputmode="numeric" aria-label="Quantidade de ${esc(p.name)}">
        <button type="button" data-step="1"${qty >= MAX_QTY ? ' disabled' : ''} aria-label="Aumentar quantidade de ${esc(p.name)}">+</button>
      </div></div>
    <div class="line-end"><b>${money(p.price * qty)}</b><button type="button" class="icon-btn plain" data-remove aria-label="Remover ${esc(p.name)}">${icon('trash')}</button></div>
  </li>`;

/* Liga os controles de quantidade de uma lista de itens e devolve o foco ao mesmo botão depois de redesenhar. */
export function bindLines(box, fallback) {
  const change = (id, qty, selector) => {
    state.setQty(id, qty);
    const again = $(`[data-id="${id}"] ${selector}:not(:disabled)`, box) || $(`[data-id="${id}"] input`, box) || fallback();
    again?.focus();
  };
  box.addEventListener('click', (e) => {
    const id = e.target.closest('[data-id]')?.dataset.id;
    const step = e.target.closest('[data-step]')?.dataset.step;
    if (step) change(id, state.qtyOf(id) + Number(step), `[data-step="${step}"]`);
    if (e.target.closest('[data-remove]')) {
      const qty = state.qtyOf(id);
      change(id, 0, 'input');
      toast(`${state.product(id).name} removido.`, { label: 'Desfazer', run: () => state.setQty(id, qty) });
    }
  });
  box.addEventListener('change', (e) => {
    const id = e.target.closest('[data-id]')?.dataset.id;
    if (id) change(id, e.target.value === '' ? 1 : Math.max(0, Number(e.target.value)), 'input');
  });
}

/* ---------- Carrinho lateral ---------- */
function initDrawer() {
  const drawer = $('#drawer');
  const body = $('.drawer-body', drawer);
  const draw = () => {
    const t = state.totals();
    body.innerHTML = t.lines.length
      ? `<ul class="lines">${t.lines.map(cartLine).join('')}</ul>
         <div class="drawer-end">${t.missing ? `<p class="tag">Faltam ${money(t.missing)} para o frete grátis.</p>` : ''}<dl>${summary(t)}</dl>
         <div class="row"><a class="btn" href="finalizar.html">Finalizar</a><a class="btn ghost" href="carrinho.html">Ver carrinho</a></div></div>`
      : emptyState('Seu carrinho está vazio', 'Que tal começar pelas placas de vídeo?');
  };
  bindLines(body, () => $('[data-close]', drawer));
  state.subscribe(draw);
  draw();
  return () => { if (!drawer.open) drawer.showModal(); };
}

/* ---------- Busca rápida (Ctrl+K) ---------- */
function initPalette() {
  const dialog = $('#palette');
  const input = $('input', dialog);
  const list = $('[role=listbox]', dialog);
  let active = 0;
  const actions = [
    { name: 'Monte seu PC', href: 'monte-seu-pc.html', icon: 'chip' },
    { name: 'Comparar produtos', href: 'comparar.html', icon: 'compare' },
    { name: 'Acompanhar pedido', href: 'pedidos.html', icon: 'truck' },
    { name: 'Trocar tema claro ou escuro', run: toggleTheme, icon: 'moon' },
    ...Object.entries(CATEGORIES).map(([k, v]) => ({ name: v, href: `produtos.html?categoria=${k}`, icon: 'tag' }))
  ].map((a) => ({ ...a, brand: '', tag: '', specs: {} }));
  let shown = [];

  const draw = () => {
    const q = input.value.trim();
    shown = q ? [...search(PRODUCTS, q, CATEGORIES).slice(0, 6), ...search(actions, q).slice(0, 4)] : actions.slice(0, 8);
    active = 0;
    list.innerHTML = shown.length
      ? shown.map((x, i) => `<li role="option" id="opcao-${i}" aria-selected="${i === 0}">${x.id
        ? `<img src="${img(x.images[0])}" alt="" width="44" height="44"><span>${esc(x.name)}</span><b>${money(x.price)}</b>`
        : `${icon(x.icon)}<span>${esc(x.name)}</span>`}</li>`).join('')
      : `<li class="none">Nada encontrado para “${esc(q)}”.</li>`;
    input.setAttribute('aria-activedescendant', shown.length ? 'opcao-0' : '');
  };
  const move = (to) => {
    if (!shown.length) return;
    list.children[active].setAttribute('aria-selected', 'false');
    active = (to + shown.length) % shown.length;
    list.children[active].setAttribute('aria-selected', 'true');
    list.children[active].scrollIntoView({ block: 'nearest' });
    input.setAttribute('aria-activedescendant', `opcao-${active}`);
  };
  const choose = (i) => {
    const x = shown[i];
    if (!x) return;
    dialog.close();
    if (x.run) x.run(); else location.href = x.id ? `produto.html?id=${x.id}` : x.href;
  };
  input.addEventListener('input', draw);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); move(active + 1); }
    if (e.key === 'ArrowUp') { e.preventDefault(); move(active - 1); }
    if (e.key === 'Enter') { e.preventDefault(); choose(active); }
  });
  list.addEventListener('click', (e) => { const li = e.target.closest('[role=option]'); if (li) choose([...list.children].indexOf(li)); });
  const open = () => { if (dialog.open) return; input.value = ''; draw(); dialog.showModal(); };
  document.addEventListener('keydown', (e) => {
    const typing = e.target.closest?.('input, textarea, select');
    if (((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') || (e.key === '/' && !typing)) { e.preventDefault(); open(); }
  });
  $$('[data-open-search]').forEach((b) => b.addEventListener('click', open));
}

/* ---------- Comparador ---------- */
function toggleCompare(id) {
  const list = state.compared();
  if (list.includes(id)) state.setCompared(list.filter((x) => x !== id));
  else if (list.length >= state.MAX_COMPARE) toast(`Dá para comparar até ${state.MAX_COMPARE} produtos por vez.`, { label: 'Ver', href: 'comparar.html' });
  else state.setCompared([...list, id]);
}
function initCompareBar() {
  const bar = $('#compare-bar');
  // Nestas páginas a barra atrapalharia o que a pessoa está fazendo
  const away = Boolean($('#comparador, #montagem, #carrinho, #finalizar, #pedidos'));
  const draw = () => {
    const list = state.compared().map(state.product);
    bar.hidden = !list.length || away;
    bar.innerHTML = `<div class="wrap"><div class="compare-thumbs">${list.map((p) => `<button type="button" data-compare="${p.id}" aria-label="Tirar ${esc(p.name)} da comparação"><img src="${img(p.images[0])}" alt="" width="48" height="48"></button>`).join('')}</div>
      <span>${plural(list.length, 'produto', 'produtos')} para comparar</span>
      ${list.length > 1 ? '<a class="btn small" href="comparar.html">Comparar</a>' : '<span class="tag">Escolha mais um</span>'}</div>`;
  };
  state.subscribe(draw);
  draw();
}

/* Mantém contadores e botões de todas as páginas de acordo com o estado */
function syncButtons() {
  const counts = { cart: state.cartCount(), fav: state.favorites().length };
  $$('[data-count]').forEach((el) => {
    const n = counts[el.dataset.count];
    el.textContent = n || '';
    el.parentElement.setAttribute('aria-label', `${el.dataset.count === 'cart' ? 'Abrir carrinho' : 'Favoritos'}, ${plural(n, 'item', 'itens')}`);
  });
  const favs = state.favorites();
  const compared = state.compared();
  $$('[data-fav]').forEach((b) => b.setAttribute('aria-pressed', favs.includes(b.dataset.fav)));
  $$('[data-compare][aria-pressed]').forEach((b) => b.setAttribute('aria-pressed', compared.includes(b.dataset.compare)));
}

export function initPage() {
  initShell();
  const openDrawer = initDrawer();
  initPalette();
  initCompareBar();
  state.subscribe(syncButtons);
  syncButtons();
  $('[data-open-cart]').addEventListener('click', openDrawer);

  document.addEventListener('click', (e) => {
    const add = e.target.closest('[data-add]');
    const fav = e.target.closest('[data-fav]');
    const compare = e.target.closest('[data-compare]');
    if (add) {
      const qty = add.hasAttribute('data-use-qty') ? Math.max(1, Number($('#qtd').value) || 1) : 1;
      state.add(add.dataset.add, qty);
      openDrawer();
    }
    if (fav) toast(state.toggleFavorite(fav.dataset.fav) ? 'Salvo nos favoritos.' : 'Removido dos favoritos.');
    if (compare) toggleCompare(compare.dataset.compare);
    // A foto clicada vira a foto da página de produto na transição entre páginas
    const thumb = e.target.closest('.product-link')?.querySelector('img');
    if (thumb) thumb.style.viewTransitionName = 'foto-produto';
  });
  // Ao voltar pelo navegador, a marca de transição não pode continuar na página
  window.addEventListener('pageshow', () => $$('.product-link img').forEach((i) => { i.style.viewTransitionName = ''; }));
}
