/* Carrinho completo, com cupom e progresso até o frete grátis. */
import { $, bindLines, cartLine, emptyState, initPage, money, summary, toast } from '../ui.js';
import { FREE_SHIPPING } from '../core.js';
import * as state from '../state.js';

const box = $('#carrinho');
function draw() {
  const t = state.totals();
  if (!t.lines.length) { box.innerHTML = emptyState('Seu carrinho está vazio', 'Que tal começar pelas placas de vídeo?'); return; }
  box.innerHTML = `<div class="cart-grid"><ul class="lines">${t.lines.map(cartLine).join('')}</ul>
    <aside class="summary"><h2>Resumo</h2>
      ${t.missing ? `<p class="tag">Faltam ${money(t.missing)} para o frete grátis.</p><progress max="${FREE_SHIPPING}" value="${FREE_SHIPPING - t.missing}" aria-label="Progresso até o frete grátis"></progress>` : ''}
      <dl>${summary(t)}</dl>
      ${t.code ? `<p>Cupom ${t.code} aplicado. <button type="button" class="linkish" data-uncoupon>Remover</button></p>`
        : '<form id="cupom"><label for="codigo">Cupom</label><div class="coupon"><input id="codigo" type="text" maxlength="20" autocomplete="off" placeholder="TIMTIM10"><button class="btn ghost">Aplicar</button></div><p class="error" role="alert"></p></form>'}
      <a class="btn" href="finalizar.html">Finalizar compra</a></aside></div>`;
}
bindLines(box, () => $('h1'));
box.addEventListener('click', (e) => { if (e.target.closest('[data-uncoupon]')) state.removeCoupon(); });
box.addEventListener('submit', (e) => {
  e.preventDefault();
  const ok = state.applyCoupon($('#codigo').value);
  if (ok) toast(`Cupom aplicado: ${ok.label}.`); else $('.error', e.target).textContent = 'Cupom inválido. Teste TIMTIM10.';
});
state.subscribe(draw);
draw();
initPage();
