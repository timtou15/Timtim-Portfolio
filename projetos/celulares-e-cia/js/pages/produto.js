/* Página de produto: galeria, cores, ficha, avaliações do visitante e parecidos. */
import { $, $$, card, creditLine, emptyState, esc, icon, img, initPage, money, toast } from '../ui.js';
import { CATEGORIES, PRODUCTS } from '../products.js';
import { MAX_QTY, PIX_RATE } from '../core.js';
import * as state from '../state.js';

const p = state.product(new URLSearchParams(location.search).get('id'));
const box = $('#produto');

const stars = (n) => `<span class="stars" role="img" aria-label="${n} de 5">${[1, 2, 3, 4, 5].map((i) => `<span class="${i <= n ? 'on' : ''}">${icon('star')}</span>`).join('')}</span>`;

function drawReviews() {
  const list = state.reviews(p.id);
  const mean = list.reduce((t, r) => t + r.stars, 0) / list.length;
  $('#lista-avaliacoes').innerHTML = list.length
    ? `<p class="mean"><b>${mean.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}</b> ${stars(Math.round(mean))}</p>` + list.map((r, i) => `<article class="review">${stars(r.stars)}<h3>${esc(r.name)}</h3><p>${esc(r.text)}</p>
        <p class="tag">${new Date(r.date).toLocaleDateString('pt-BR', { dateStyle: 'long' })} <button type="button" class="linkish" data-del="${i}">Apagar</button></p></article>`).join('')
    : '<p class="tag">Ninguém avaliou ainda. A sua pode ser a primeira.</p>';
}

if (!p) {
  box.innerHTML = emptyState('Produto não encontrado', 'O endereço pode estar errado ou o produto saiu do catálogo.', '<a class="btn" href="produtos.html">Ver todos os produtos</a>', 'h1');
  $('#extras').hidden = true;
} else {
  document.title = `${p.name} | Celulares & Cia`;
  const colors = p.group ? PRODUCTS.filter((x) => x.group === p.group) : [];
  box.innerHTML = `
    <nav class="crumbs" aria-label="Caminho"><a href="index.html">Início</a> / <a href="produtos.html?categoria=${p.cat}">${CATEGORIES[p.cat]}</a> / <span aria-current="page">${esc(p.name)}</span></nav>
    <div class="detail">
      <div class="gallery">
        <div class="photo"><img id="foto" src="${img(p.images[0])}" alt="${esc(p.name)}" width="560" height="560"></div>
        ${p.images.length > 1 ? `<div class="thumbs">${p.images.map((i, n) => `<button type="button" data-photo="${img(i)}" data-credit="${esc(creditLine(i))}" aria-label="Ver foto ${n + 1}" aria-pressed="${n === 0}"><img src="${img(i)}" alt="" width="80" height="80"></button>`).join('')}</div>` : ''}
        ${p.images[0].endsWith('.svg') ? '<p class="tag">Imagem ilustrativa.</p>' : `<p class="tag photo-credit" id="credito">${creditLine(p.images[0])}</p>`}
      </div>
      <div>
        <p class="tag">${esc(p.brand)}${p.cond ? ` · <span class="badge inline">${p.cond}</span>` : ''}</p>
        <h1>${esc(p.name)}</h1>
        <p class="about">${esc(p.about)}</p>
        ${colors.length > 1 ? `<div class="colors"><span id="cor">Cor: <b>${esc(p.color)}</b></span><ul aria-labelledby="cor">${colors.map((x) => `<li><a href="produto.html?id=${x.id}" style="--cor:${x.swatch}" aria-label="${esc(x.color)}, ${esc(x.tag)}" title="${esc(x.color)}, ${esc(x.tag)}"${x.id === p.id ? ' aria-current="true"' : ''}></a></li>`).join('')}</ul></div>` : ''}
        <p class="price big">${money(p.price)}</p>
        <p class="parcel">12x de ${money(p.price / 12)} sem juros, ou ${money(p.price * (1 - PIX_RATE))} no Pix</p>
        ${p.cat === 'controles' ? `<p class="note">${icon('tag')} Leve 3 controles e pague 2. O desconto entra no carrinho.</p>` : ''}
        ${p.cond ? `<p class="note">${icon('check')} Seminovo revisado na loja, com 3 meses de garantia. Modelo fora de linha no fabricante.</p>` : ''}
        ${p.part ? `<p class="note">${icon('chip')} <a href="monte-seu-pc.html?${p.part}=${p.id}">Montar um PC com esta peça</a></p>` : ''}
        <div class="buy">
          <label for="qtd">Quantidade</label><input id="qtd" type="number" min="1" max="${MAX_QTY}" value="1" inputmode="numeric">
          <button type="button" class="btn" data-add="${p.id}" data-use-qty>Adicionar ao carrinho</button>
          <button type="button" class="icon-btn" data-fav="${p.id}" aria-pressed="false" aria-label="Favoritar" title="Favoritar">${icon('heart')}</button>
          <button type="button" class="icon-btn" data-compare="${p.id}" aria-pressed="false" aria-label="Comparar" title="Comparar">${icon('compare')}</button>
        </div>
        <h2>Ficha técnica</h2>
        <table class="specs">${Object.entries(p.specs).map(([k, v]) => `<tr><th scope="row">${esc(k)}</th><td>${esc(v)}</td></tr>`).join('')}</table>
      </div>
    </div>`;
  box.addEventListener('click', (e) => {
    const b = e.target.closest('[data-photo]');
    if (!b) return;
    $('#foto').src = b.dataset.photo;
    if ($('#credito')) $('#credito').innerHTML = b.dataset.credit;
    $$('[data-photo]', box).forEach((x) => x.setAttribute('aria-pressed', x === b));
  });

  $('#parecidos').innerHTML = PRODUCTS.filter((x) => x.cat === p.cat && x.id !== p.id)
    .sort((a, b) => Math.abs(a.price - p.price) - Math.abs(b.price - p.price)).slice(0, 4).map(card).join('');

  const form = $('#avaliar');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const [name, text, stars] = [form.nome.value.trim(), form.texto.value.trim(), Number(form.estrelas.value)];
    $('.error', form).textContent = !stars ? 'Escolha de 1 a 5 estrelas.' : !name || !text ? 'Preencha o nome e o comentário.' : '';
    if (!stars || !name || !text) return;
    state.setReviews(p.id, [{ name, text, stars, date: new Date().toISOString() }, ...state.reviews(p.id)]);
    form.reset();
    drawReviews();
    toast('Avaliação salva neste navegador.');
  });
  $('#lista-avaliacoes').addEventListener('click', (e) => {
    const i = e.target.closest('[data-del]')?.dataset.del;
    if (i === undefined) return;
    const before = state.reviews(p.id);
    state.setReviews(p.id, before.filter((_, n) => n !== Number(i)));
    drawReviews();
    toast('Avaliação apagada.', { label: 'Desfazer', run: () => { state.setReviews(p.id, before); drawReviews(); } });
  });
  drawReviews();
  state.markSeen(p.id);
}
initPage();
