/* Comportamento de cada página, escolhido pelos elementos presentes. */
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const { money, esc, icon, product } = Store;
  const query = new URLSearchParams(location.search);

  /* Vitrines do início: data-shelf="categoria" data-limit="4" */
  $$('[data-shelf]').forEach((box) => {
    box.innerHTML = PRODUCTS.filter((p) => p.cat === box.dataset.shelf).slice(0, Number(box.dataset.limit)).map(Store.card).join('');
  });

  /* Catálogo com busca, categoria, marca, preço e ordem. Tudo fica na URL. */
  const catalog = $('#catalogo');
  if (catalog) {
    const form = $('#filtros');
    const el = form.elements;
    const brands = [...new Set(PRODUCTS.map((p) => p.brand))].sort();
    el.categoria.innerHTML = '<option value="">Todas</option>' + Object.entries(CATEGORIES).map(([k, v]) => `<option value="${k}">${v}</option>`).join('');
    el.marca.innerHTML = '<option value="">Todas</option>' + brands.map((b) => `<option>${b}</option>`).join('');
    const fromUrl = () => {
      const q = new URLSearchParams(location.search);
      ['busca', 'categoria', 'marca', 'preco', 'ordem'].forEach((k) => { el[k].value = q.get(k) || ''; if (el[k].selectedIndex === -1) el[k].value = ''; });
    };
    const SORT = { menor: (a, b) => a.price - b.price, maior: (a, b) => b.price - a.price, nome: (a, b) => a.name.localeCompare(b.name, 'pt-BR') };
    const draw = () => {
      const words = Store.normalize(el.busca.value).split(/\s+/).filter(Boolean);
      const list = PRODUCTS.filter((p) => {
        const text = Store.normalize([p.name, p.brand, p.tag, CATEGORIES[p.cat], Object.entries(p.specs).flat().join(' ')].join(' '));
        return words.every((w) => text.includes(w)) && (!el.categoria.value || p.cat === el.categoria.value) &&
          (!el.marca.value || p.brand === el.marca.value) && (!el.preco.value || p.price <= Number(el.preco.value));
      });
      if (SORT[el.ordem.value]) list.sort(SORT[el.ordem.value]);
      $('#contagem').textContent = `${list.length} ${list.length === 1 ? 'produto' : 'produtos'}`;
      $('#titulo-catalogo').textContent = CATEGORIES[el.categoria.value] || 'Produtos';
      catalog.innerHTML = list.length ? list.map(Store.card).join('')
        : '<div class="empty"><h2>Nada encontrado</h2><p>Tente outra palavra ou limpe os filtros.</p><button type="button" class="btn" data-clear>Limpar filtros</button></div>';
    };
    const toUrl = () => {
      const q = new URLSearchParams([...new FormData(form)].filter(([, v]) => v.trim()));
      history.replaceState(null, '', q.size ? `?${q}` : location.pathname);
    };
    const update = () => { toUrl(); draw(); };
    form.addEventListener('input', update);
    form.addEventListener('submit', (e) => { e.preventDefault(); update(); });
    document.addEventListener('click', (e) => {
      if (!e.target.closest('[data-clear]')) return;
      ['busca', 'categoria', 'marca', 'preco', 'ordem'].forEach((k) => { el[k].value = ''; });
      update();
    });
    fromUrl();
    draw();
  }

  /* Página de produto */
  const detail = $('#produto');
  if (detail) {
    const p = product(query.get('id'));
    if (!p) {
      detail.innerHTML = '<div class="empty"><h1>Produto não encontrado</h1><p>O endereço pode estar errado ou o produto saiu do catálogo.</p><a class="btn" href="produtos.html">Ver todos os produtos</a></div>';
      $('#relacionados').hidden = true;
    } else {
      document.title = `${p.name} | Celulares & Cia`;
      const src = (i) => `images/${i}.webp`;
      detail.innerHTML = `
        <nav class="crumbs" aria-label="Caminho"><a href="index.html">Início</a> / <a href="produtos.html?categoria=${p.cat}">${CATEGORIES[p.cat]}</a> / <span aria-current="page">${esc(p.name)}</span></nav>
        <div class="detail">
          <div><div class="photo"><img id="foto" src="${src(p.images[0])}" alt="${esc(p.name)}" width="560" height="560"></div>
            ${p.images.length > 1 ? `<div class="thumbs">${p.images.map((i, n) => `<button type="button" data-photo="${src(i)}" aria-label="Ver foto ${n + 1}" aria-pressed="${n === 0}"><img src="${src(i)}" alt="" width="80" height="80"></button>`).join('')}</div>` : ''}</div>
          <div>
            <p class="tag">${esc(p.brand)}</p><h1>${esc(p.name)}</h1>
            <p class="about">${esc(p.about)}</p>
            <p class="price big">${money(p.price)}</p>
            <p class="parcel">12x de ${money(p.price / 12)} sem juros, ou ${money(p.price * 0.95)} no Pix</p>
            ${p.cat === 'controles' ? `<p class="promo">${icon('tag')} Leve 3 controles e pague 2. O desconto entra no carrinho.</p>` : ''}
            <div class="buy"><label for="qtd">Quantidade</label><input id="qtd" type="number" min="1" max="${Store.MAX_QTY}" value="1" inputmode="numeric">
              <button type="button" class="btn" data-add="${p.id}" data-use-qty>Adicionar ao carrinho</button>
              <button type="button" class="fav inline" data-fav="${p.id}" aria-pressed="${Store.favorites().includes(p.id)}" aria-label="Favoritar">${icon('heart')}</button></div>
            <h2>Ficha técnica</h2>
            <table>${Object.entries(p.specs).map(([k, v]) => `<tr><th scope="row">${esc(k)}</th><td>${esc(v)}</td></tr>`).join('')}</table>
          </div>
        </div>`;
      detail.addEventListener('click', (e) => {
        const b = e.target.closest('[data-photo]');
        if (!b) return;
        $('#foto').src = b.dataset.photo;
        $$('[data-photo]', detail).forEach((x) => x.setAttribute('aria-pressed', x === b));
      });
      $('#relacionados .grid').innerHTML = PRODUCTS.filter((x) => x.cat === p.cat && x.id !== p.id)
        .sort((a, b) => Math.abs(a.price - p.price) - Math.abs(b.price - p.price)).slice(0, 4).map(Store.card).join('');
    }
  }

  /* Favoritos */
  const favs = $('#favoritos');
  if (favs) {
    const draw = () => {
      const list = Store.favorites().map(product);
      favs.innerHTML = list.length ? `<div class="grid">${list.map(Store.card).join('')}</div>`
        : '<div class="empty"><h2>Nenhum favorito ainda</h2><p>Toque no coração de um produto para guardar aqui.</p><a class="btn" href="produtos.html">Ver produtos</a></div>';
    };
    document.addEventListener('store:change', draw);
    draw();
  }

  /* Resumo de valores, usado no carrinho e na finalização */
  const summary = (t) => [
    ['Subtotal', money(t.subtotal)],
    t.promo && ['Leve 3, pague 2', `− ${money(t.promo)}`],
    t.coupon && [`Cupom ${t.code}`, `− ${money(t.coupon)}`],
    t.pix && ['Desconto no Pix', `− ${money(t.pix)}`],
    ['Frete', t.shipping ? money(t.shipping) : 'Grátis']
  ].filter(Boolean).map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('') + `<div class="sum"><dt>Total</dt><dd>${money(t.total)}</dd></div>`;
  const emptyCart = '<div class="empty"><h2>Seu carrinho está vazio</h2><p>Que tal começar pelas placas de vídeo?</p><a class="btn" href="produtos.html">Ver produtos</a></div>';

  /* Carrinho */
  const cartBox = $('#carrinho');
  if (cartBox) {
    const draw = () => {
      const t = Store.totals();
      if (!t.lines.length) { cartBox.innerHTML = emptyCart; return; }
      cartBox.innerHTML = `<div class="cart-grid"><ul class="lines">${t.lines.map(({ product: p, qty }) => `
        <li data-id="${p.id}"><a class="line-img" href="produto.html?id=${p.id}" tabindex="-1" aria-hidden="true"><img src="images/${p.images[0]}.webp" alt="" width="96" height="96"></a>
          <div class="line-info"><h2><a href="produto.html?id=${p.id}">${esc(p.name)}</a></h2><p class="tag">${money(p.price)} cada</p>
            <div class="qty"><button type="button" data-step="-1" aria-label="Diminuir quantidade de ${esc(p.name)}">−</button><input type="number" min="0" max="${Store.MAX_QTY}" value="${qty}" aria-label="Quantidade de ${esc(p.name)}"><button type="button" data-step="1"${qty >= Store.MAX_QTY ? ' disabled' : ''} aria-label="Aumentar quantidade de ${esc(p.name)}">+</button></div></div>
          <div class="line-end"><b>${money(p.price * qty)}</b><button type="button" class="remove" data-remove aria-label="Remover ${esc(p.name)}">${icon('trash')}</button></div></li>`).join('')}</ul>
        <aside class="summary"><h2>Resumo</h2><dl>${summary(t)}</dl>
          ${t.code ? `<p class="coupon-on">Cupom ${t.code} aplicado. <button type="button" class="linkish" data-uncoupon>Remover</button></p>`
            : '<form id="cupom"><label for="codigo">Cupom</label><div class="coupon"><input id="codigo" type="text" maxlength="20" autocomplete="off" placeholder="TIMTIM10"><button class="btn ghost">Aplicar</button></div><p class="error" role="alert"></p></form>'}
          ${t.shipping ? `<p class="tag">Faltam ${money(500 - (t.subtotal - t.promo - t.coupon))} para o frete grátis.</p>` : ''}
          <a class="btn" href="finalizar.html">Finalizar compra</a></aside></div>`;
    };
    // Redesenha mantendo o foco no mesmo controle
    const change = (id, qty, selector) => {
      Store.setQty(id, qty);
      const again = $(`[data-id="${id}"] ${selector}`, cartBox);
      if (again) again.focus(); else { const h = $('h1'); h.tabIndex = -1; h.focus(); }
    };
    cartBox.addEventListener('click', (e) => {
      const li = e.target.closest('[data-id]');
      const step = e.target.closest('[data-step]');
      if (step) change(li.dataset.id, Number($('input', li).value) + Number(step.dataset.step), `[data-step="${step.dataset.step}"]`);
      if (e.target.closest('[data-remove]')) { const p = product(li.dataset.id); change(p.id, 0, 'input'); Store.toast(`${p.name} removido.`); }
      if (e.target.closest('[data-uncoupon]')) Store.removeCoupon();
    });
    cartBox.addEventListener('change', (e) => {
      const li = e.target.closest('[data-id]');
      if (li) change(li.dataset.id, e.target.value === '' ? 1 : Math.max(0, Number(e.target.value)), 'input');
    });
    cartBox.addEventListener('submit', (e) => {
      e.preventDefault();
      const ok = Store.applyCoupon($('#codigo').value);
      if (ok) Store.toast(`Cupom aplicado: ${ok.label}.`); else $('.error', e.target).textContent = 'Cupom inválido. Teste TIMTIM10.';
    });
    document.addEventListener('store:change', draw);
    draw();
  }

  /* Finalização. Não pede dados de cartão: o pagamento é simulado. */
  const checkout = $('#finalizar');
  if (checkout) {
    const el = checkout.elements;
    const draw = () => {
      const t = Store.totals(el.pagamento.value);
      if (!t.lines.length) { $('#caixa').innerHTML = emptyCart; return; }
      $('#resumo').innerHTML = `<ul class="mini">${t.lines.map((l) => `<li>${l.qty}x ${esc(l.product.name)}</li>`).join('')}</ul><dl>${summary(t)}</dl>${el.pagamento.value === 'cartao' ? `<p class="tag">12x de ${money(t.total / 12)} sem juros</p>` : ''}`;
    };
    const setError = (name, msg) => { $(`[data-error=${name}]`).textContent = msg; el[name].setAttribute('aria-invalid', Boolean(msg)); };
    let lookup = 0;
    async function findCep(cep) {
      const mine = ++lookup;
      const note = $('#cep-nota');
      note.textContent = 'Buscando endereço...';
      try {
        const r = await fetch(`https://viacep.com.br/ws/${cep}/json/`, { signal: AbortSignal.timeout(6000) });
        const a = await r.json();
        if (mine !== lookup) return;
        if (a.erro) { note.textContent = 'CEP não encontrado. Preencha o endereço abaixo.'; return; }
        if (a.logradouro) el.rua.value = a.logradouro;
        el.cidade.value = `${a.localidade}, ${a.uf}`;
        ['rua', 'cidade'].forEach((k) => { if (el[k].value) setError(k, ''); });
        note.textContent = 'Endereço preenchido. Confira e complete o número.';
      } catch {
        if (mine === lookup) note.textContent = 'Não deu para buscar o CEP agora. Preencha o endereço abaixo.';
      }
    }
    checkout.addEventListener('input', (e) => {
      const { name } = e.target;
      if (name === 'cep') {
        const d = e.target.value.replace(/\D/g, '').slice(0, 8);
        e.target.value = d.length > 5 ? `${d.slice(0, 5)}-${d.slice(5)}` : d;
        if (d.length === 8) findCep(d); else { lookup++; $('#cep-nota').textContent = ''; }
      }
      if (name === 'pagamento') draw(); else setError(name, '');
    });
    checkout.addEventListener('submit', (e) => {
      e.preventDefault();
      const v = (k) => el[k].value.trim();
      const errors = {
        nome: v('nome') ? '' : 'Informe o nome de quem recebe.',
        cep: /^\d{5}-\d{3}$/.test(v('cep')) ? '' : 'Informe um CEP com 8 números.',
        rua: v('rua') ? '' : 'Informe a rua.',
        numero: v('numero') ? '' : 'Informe o número.',
        cidade: v('cidade') ? '' : 'Informe a cidade.'
      };
      Object.entries(errors).forEach(([k, m]) => setError(k, m));
      const first = Object.keys(errors).find((k) => errors[k]);
      if (first) { el[first].focus(); return; }
      const order = Store.placeOrder({ nome: v('nome'), cidade: v('cidade') }, el.pagamento.value);
      if (order) location.href = `pedidos.html?novo=${order.id}`;
    });
    document.addEventListener('store:change', draw);
    draw();
  }

  /* Pedidos */
  const ordersBox = $('#pedidos');
  if (ordersBox) {
    const PAY = { pix: 'Pix', cartao: 'Cartão em 12x', boleto: 'Boleto' };
    const draw = () => {
      const list = Store.orders();
      const fresh = list.find((o) => o.id === query.get('novo'));
      ordersBox.innerHTML = (fresh ? `<p class="success">${icon('check')} <span>Pedido ${esc(fresh.id)} confirmado. É uma simulação, então nada será cobrado ou enviado.</span></p>` : '') +
        (list.length ? list.map((o) => {
          const at = Store.orderStep(o);
          return `<article class="order"><header><div><h2>Pedido ${esc(o.id)}</h2><p class="tag">${new Date(o.date).toLocaleString('pt-BR', { dateStyle: 'long', timeStyle: 'short' })}, ${PAY[o.payment]}</p></div><b class="price">${money(o.total)}</b></header>
            <ol class="track">${Store.STEPS.map(([s], i) => `<li class="${i <= at ? 'done' : ''}"${i === at ? ' aria-current="step"' : ''}>${s}</li>`).join('')}</ol>
            <ul class="mini">${o.items.map((i) => `<li>${i.qty}x ${esc(i.name)}</li>`).join('')}</ul>
            <p class="tag">Entrega para ${esc(o.customer.nome)}, ${esc(o.customer.cidade)}</p>
            <button type="button" class="linkish" data-del="${esc(o.id)}">Apagar do histórico</button></article>`;
        }).join('') : '<div class="empty"><h2>Nenhum pedido ainda</h2><p>Depois de finalizar uma compra, você acompanha por aqui.</p><a class="btn" href="produtos.html">Ver produtos</a></div>');
    };
    ordersBox.addEventListener('click', (e) => { const b = e.target.closest('[data-del]'); if (b) Store.removeOrder(b.dataset.del); });
    document.addEventListener('store:change', draw);
    draw();
    setInterval(() => { if (!document.hidden && Store.orders().length) draw(); }, 30000);
  }

  /* Contato */
  const contact = $('#form-contato');
  if (contact) {
    contact.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = contact.elements.nome.value.trim();
      const ok = $('#contato-ok');
      if (!name || !contact.elements.mensagem.value.trim()) { ok.textContent = 'Preencha o nome e a mensagem.'; return; }
      ok.textContent = `Obrigado, ${name}! Como a loja é uma demonstração, a mensagem não foi enviada a ninguém. Para falar com o autor, use o formulário do portfólio.`;
      contact.reset();
    });
  }
})();
