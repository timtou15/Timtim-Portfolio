/* Regras da loja (carrinho, promoções, frete, pedidos) e as partes comuns a todas as páginas. */
window.Store = (function () {
  const CLUB = 'celularesecia:';
  const MAX_QTY = 10;
  const COUPONS = { TIMTIM10: { label: '10% de desconto', rate: 0.1 }, BEMVINDO5: { label: '5% de desconto', rate: 0.05 } };
  const PIX_RATE = 0.05;
  const FREE_SHIPPING = 500;

  const memory = {};
  const read = (key, fallback) => {
    try { const v = JSON.parse(localStorage.getItem(CLUB + key)); return v === null ? fallback : v; } catch { return key in memory ? memory[key] : fallback; }
  };
  const write = (key, value) => {
    memory[key] = value;
    try { localStorage.setItem(CLUB + key, JSON.stringify(value)); } catch { /* sem armazenamento: vale só nesta página */ }
    document.dispatchEvent(new CustomEvent('store:change'));
  };

  const money = (n) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  const round = (n) => Math.round(n * 100) / 100;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const product = (id) => PRODUCTS.find((p) => p.id === id);
  const normalize = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

  /* Carrinho: { id: quantidade }. Ignora itens que não existem mais no catálogo. */
  const cart = () => {
    const raw = read('carrinho', {});
    return Object.entries(raw && typeof raw === 'object' ? raw : {})
      .filter(([id, q]) => product(id) && Number.isInteger(q) && q > 0)
      .map(([id, qty]) => ({ product: product(id), qty: Math.min(qty, MAX_QTY) }));
  };
  const setQty = (id, qty) => {
    const next = Object.fromEntries(cart().map((l) => [l.product.id, l.qty]));
    if (qty > 0) next[id] = Math.min(Math.floor(qty), MAX_QTY); else delete next[id];
    write('carrinho', next);
  };
  const add = (id, qty = 1) => {
    const line = cart().find((l) => l.product.id === id);
    setQty(id, (line ? line.qty : 0) + qty);
  };
  const clearCart = () => { write('carrinho', {}); write('cupom', ''); };

  const favorites = () => read('favoritos', []).filter(product);
  const toggleFavorite = (id) => {
    const list = favorites();
    const on = !list.includes(id);
    write('favoritos', on ? [...list, id] : list.filter((x) => x !== id));
    return on;
  };

  /* Leve 3 controles, pague 2: a cada três, o mais barato sai de graça. */
  const controllerPromo = (lines) => {
    const prices = lines.filter((l) => l.product.cat === 'controles')
      .flatMap((l) => Array(l.qty).fill(l.product.price)).sort((a, b) => b - a);
    return prices.filter((_, i) => i % 3 === 2).reduce((t, p) => t + p, 0);
  };
  const totals = (payment) => {
    const lines = cart();
    const subtotal = lines.reduce((t, l) => t + l.product.price * l.qty, 0);
    const promo = controllerPromo(lines);
    const code = read('cupom', '');
    const coupon = COUPONS[code] ? round((subtotal - promo) * COUPONS[code].rate) : 0;
    const goods = subtotal - promo - coupon;
    const pix = payment === 'pix' ? round(goods * PIX_RATE) : 0;
    const shipping = !lines.length || goods >= FREE_SHIPPING ? 0 : 29.9;
    return { lines, subtotal, promo, code: COUPONS[code] ? code : '', coupon, pix, shipping, total: round(goods - pix + shipping) };
  };
  const applyCoupon = (code) => {
    const c = code.trim().toUpperCase();
    if (!Object.hasOwn(COUPONS, c)) return null;
    write('cupom', c);
    return COUPONS[c];
  };
  const removeCoupon = () => write('cupom', '');

  const orders = () => read('pedidos', []);
  const placeOrder = (customer, payment) => {
    const t = totals(payment);
    if (!t.lines.length) return null;
    const order = {
      id: `CC-${Date.now().toString(36).toUpperCase()}`, date: new Date().toISOString(), customer, payment, total: t.total,
      items: t.lines.map((l) => ({ id: l.product.id, name: l.product.name, qty: l.qty, price: l.product.price }))
    };
    write('pedidos', [order, ...orders()]);
    clearCart();
    return order;
  };
  /* O acompanhamento é simulado: cada etapa avança com o tempo desde o pedido. */
  const STEPS = [['Pedido recebido', 0], ['Pagamento aprovado', 1], ['Em separação', 3], ['Enviado', 10], ['Entregue', 30]];
  const orderStep = (o, now = Date.now()) => {
    const minutes = (now - new Date(o.date)) / 60000;
    return STEPS.reduce((at, [, m], i) => (minutes >= m ? i : at), 0);
  };
  const removeOrder = (id) => write('pedidos', orders().filter((o) => o.id !== id));

  /* ---------- Partes visuais comuns ---------- */
  const ICONS = {
    cart: '<path d="M3 4h2.500l2.200 11h10.600L20.500 7.500H6.300"/><circle cx="9" cy="19.500" r="1.500"/><circle cx="17" cy="19.500" r="1.500"/>',
    heart: '<path d="M12 20s-7.500-4.700-7.500-10.200A4.300 4.300 0 0 1 12 7.300a4.300 4.300 0 0 1 7.500 2.500C19.500 15.300 12 20 12 20z"/>',
    search: '<circle cx="11" cy="11" r="6.500"/><path d="m16 16 4.500 4.500"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    trash: '<path d="M4 7h16M9 7V4.500h6V7M6.500 7l1 13h9l1-13"/>',
    truck: '<path d="M3 6h11v10H3zM14 9.500h4l3 3.500v3h-7"/><circle cx="7.500" cy="17.500" r="1.800"/><circle cx="17.500" cy="17.500" r="1.800"/>',
    check: '<circle cx="12" cy="12" r="9"/><path d="m8 12.500 2.800 2.800L16 9.500"/>',
    card: '<rect x="3" y="5.500" width="18" height="13" rx="2"/><path d="M3 10h18"/>',
    tag: '<path d="M4 4h8l8 8-8 8-8-8z"/><circle cx="8.500" cy="8.500" r="1.200"/>'
  };
  const icon = (n) => `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n]}</svg>`;

  const card = (p) => `
    <article class="product">
      <button type="button" class="fav" data-fav="${p.id}" aria-pressed="${favorites().includes(p.id)}" aria-label="Favoritar ${esc(p.name)}">${icon('heart')}</button>
      <a class="product-link" href="produto.html?id=${p.id}">
        <span class="thumb"><img src="images/${p.images[0]}.webp" alt="" width="300" height="300" loading="lazy"></span>
        <h3>${esc(p.name)}</h3>
      </a>
      <p class="tag">${esc(p.tag)}</p>
      <p class="price">${money(p.price)}</p>
      <p class="parcel">12x de ${money(p.price / 12)} sem juros</p>
      <button type="button" class="btn" data-add="${p.id}" aria-label="Adicionar ${esc(p.name)} ao carrinho">Adicionar</button>
    </article>`;

  let timer;
  const toast = (msg, link) => {
    const t = document.getElementById('toast');
    t.innerHTML = `${esc(msg)}${link ? ` <a href="${link[0]}">${link[1]}</a>` : ''}`;
    t.classList.add('show');
    clearTimeout(timer);
    timer = setTimeout(() => t.classList.remove('show'), 4000);
  };

  const NAV = [['index.html', 'Início'], ['produtos.html', 'Produtos'], ['pedidos.html', 'Pedidos'], ['sobre.html', 'Sobre'], ['contato.html', 'Contato']];
  const here = location.pathname.split('/').pop() || 'index.html';
  const current = (href) => (href === here ? ' aria-current="page"' : '');

  function header() {
    document.write(`
      <a class="skip" href="#conteudo">Pular para o conteúdo</a>
      <p class="demo-bar">Loja de demonstração: nada é vendido, cobrado ou enviado. <a href="../../index.html#portfolio">Voltar ao portfólio</a></p>
      <header class="site-header"><div class="wrap header-row">
        <a class="brand" href="index.html"><img src="images/logo.webp" alt="" width="46" height="46"><span>Celulares &amp; Cia</span></a>
        ${here === 'produtos.html' ? '' : `<form class="search" action="produtos.html" role="search"><input type="search" name="busca" aria-label="Buscar produtos" placeholder="Buscar produtos" maxlength="60"><button aria-label="Buscar">${icon('search')}</button></form>`}
        <nav id="menu" class="menu" aria-label="Principal">${NAV.map(([h, l]) => `<a href="${h}"${current(h)}>${l}</a>`).join('')}</nav>
        <div class="quick">
          <a href="favoritos.html"${current('favoritos.html')} aria-label="Favoritos">${icon('heart')}<span class="count" data-count="fav"></span></a>
          <a href="carrinho.html"${current('carrinho.html')} aria-label="Carrinho">${icon('cart')}<span class="count" data-count="cart"></span></a>
          <button class="menu-btn" type="button" aria-expanded="false" aria-controls="menu" aria-label="Abrir menu">${icon('menu')}</button>
        </div>
      </div></header>`);
    const btn = document.querySelector('.menu-btn');
    const menu = document.getElementById('menu');
    const set = (open) => {
      btn.setAttribute('aria-expanded', open);
      btn.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
      menu.classList.toggle('open', open);
    };
    btn.addEventListener('click', () => set(btn.getAttribute('aria-expanded') !== 'true'));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && menu.classList.contains('open')) { set(false); btn.focus(); }
    });
  }

  function footer() {
    document.write(`
      <footer class="site-footer"><div class="wrap footer-grid">
        <div><h2>Celulares &amp; Cia</h2><p>Placas de vídeo, consoles, controles e celulares. Loja fictícia criada como projeto de portfólio.</p></div>
        <div><h2>Loja</h2><ul>${Object.entries(CATEGORIES).map(([k, v]) => `<li><a href="produtos.html?categoria=${k}">${v}</a></li>`).join('')}</ul></div>
        <div><h2>Minha conta</h2><ul><li><a href="carrinho.html">Carrinho</a></li><li><a href="favoritos.html">Favoritos</a></li><li><a href="pedidos.html">Acompanhar pedido</a></li></ul></div>
        <div><h2>Ajuda</h2><ul><li><a href="contato.html">Contato</a></li><li><a href="sobre.html">Sobre a loja</a></li><li><a href="privacidade.html">Privacidade e termos</a></li></ul></div>
      </div><p class="wrap copyright">© 2022–${new Date().getFullYear()} Luiz Cabral. Marcas e imagens de produtos pertencem aos seus donos.</p></footer>
      <div id="toast" class="toast" role="status" aria-live="polite"></div>`);
    const counts = () => {
      const n = { cart: cart().reduce((t, l) => t + l.qty, 0), fav: favorites().length };
      document.querySelectorAll('[data-count]').forEach((el) => {
        el.textContent = n[el.dataset.count] || '';
        el.parentElement.setAttribute('aria-label', `${el.dataset.count === 'cart' ? 'Carrinho' : 'Favoritos'}, ${n[el.dataset.count]} ${n[el.dataset.count] === 1 ? 'item' : 'itens'}`);
      });
    };
    document.addEventListener('store:change', counts);
    window.addEventListener('storage', () => document.dispatchEvent(new CustomEvent('store:change')));
    counts();
    document.querySelectorAll('[data-icon]').forEach((el) => { el.innerHTML = icon(el.dataset.icon); });

    document.addEventListener('click', (e) => {
      const addBtn = e.target.closest('[data-add]');
      const favBtn = e.target.closest('[data-fav]');
      if (addBtn) {
        const p = product(addBtn.dataset.add);
        const qty = document.getElementById('qtd');
        add(p.id, addBtn.hasAttribute('data-use-qty') && qty ? Math.max(1, Number(qty.value) || 1) : 1);
        toast(`${p.name} no carrinho.`, ['carrinho.html', 'Ver carrinho']);
      }
      if (favBtn) {
        const on = toggleFavorite(favBtn.dataset.fav);
        favBtn.setAttribute('aria-pressed', on);
        toast(on ? 'Salvo nos favoritos.' : 'Removido dos favoritos.');
      }
    });
  }

  return { MAX_QTY, STEPS, money, esc, product, normalize, cart, setQty, add, clearCart, favorites, toggleFavorite, controllerPromo, totals,
    applyCoupon, removeCoupon, orders, placeOrder, orderStep, removeOrder, icon, card, toast, header, footer };
})();
