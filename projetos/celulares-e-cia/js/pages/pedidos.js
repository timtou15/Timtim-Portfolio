/* Histórico e acompanhamento simulado dos pedidos. */
import { $, emptyState, esc, icon, initPage, money, toast } from '../ui.js';
import { STEPS, orderStep } from '../core.js';
import * as state from '../state.js';

const PAY = { pix: 'Pix', cartao: 'Cartão em 12x', boleto: 'Boleto' };
const box = $('#pedidos');
const fresh = new URLSearchParams(location.search).get('novo');

function draw() {
  const list = state.orders();
  box.innerHTML = (list.some((o) => o.id === fresh) ? `<p class="success">${icon('check')} <span>Pedido ${esc(fresh)} confirmado. É uma simulação, então nada será cobrado ou enviado.</span></p>` : '') +
    (list.map((o) => {
      const at = orderStep(o.date);
      return `<article class="order" data-order="${esc(o.id)}"><header><div><h2>Pedido ${esc(o.id)}</h2><p class="tag">${new Date(o.date).toLocaleString('pt-BR', { dateStyle: 'long', timeStyle: 'short' })}, ${PAY[o.payment]}</p></div><b class="price">${money(o.total)}</b></header>
        <ol class="track">${STEPS.map(([s], i) => `<li class="${i <= at ? 'done' : ''}"${i === at ? ' aria-current="step"' : ''}>${s}</li>`).join('')}</ol>
        <ul class="mini">${o.items.map((i) => `<li>${i.qty}x ${esc(i.name)}</li>`).join('')}</ul>
        <p class="tag">Entrega para ${esc(o.customer.nome)}, ${esc(o.customer.cidade)}</p>
        <div class="row"><button type="button" class="btn ghost small" data-again>Comprar de novo</button><button type="button" class="linkish" data-del>Apagar do histórico</button></div></article>`;
    }).join('') || emptyState('Nenhum pedido ainda', 'Depois de finalizar uma compra, você acompanha por aqui.'));
}
box.addEventListener('click', (e) => {
  const id = e.target.closest('[data-order]')?.dataset.order;
  const before = state.orders();
  if (e.target.closest('[data-del]')) {
    state.setOrders(before.filter((o) => o.id !== id));
    toast('Pedido apagado do histórico.', { label: 'Desfazer', run: () => state.setOrders(before) });
  }
  if (e.target.closest('[data-again]')) {
    before.find((o) => o.id === id).items.filter((i) => state.product(i.id)).forEach((i) => state.add(i.id, i.qty));
    $('[data-open-cart]').click();
  }
});
state.subscribe(draw);
draw();
initPage();
// Atualiza a etapa sem tirar o foco de quem está usando a página
setInterval(() => { if (!document.hidden && !box.contains(document.activeElement)) draw(); }, 30000);
