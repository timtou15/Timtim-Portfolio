/* Finalização. Não pede dados de cartão: o pagamento é simulado. */
import { $, emptyState, esc, initPage, money, summary } from '../ui.js';
import * as state from '../state.js';

const form = $('#finalizar');
const el = form.elements;
function draw() {
  const t = state.totals(el.pagamento.value);
  if (!t.lines.length) { $('#caixa').innerHTML = emptyState('Seu carrinho está vazio', 'Escolha um produto antes de finalizar.'); return; }
  $('#resumo').innerHTML = `<ul class="mini">${t.lines.map((l) => `<li>${l.qty}x ${esc(l.product.name)}</li>`).join('')}</ul><dl>${summary(t)}</dl>${el.pagamento.value === 'cartao' ? `<p class="tag">12x de ${money(t.total / 12)} sem juros</p>` : ''}`;
}
const setError = (name, msg) => { $(`[data-error=${name}]`).textContent = msg; el[name].setAttribute('aria-invalid', Boolean(msg)); };

let lookup = 0; // descarta respostas de CEPs que já foram trocados
async function findCep(cep) {
  const mine = ++lookup;
  const note = $('#cep-nota');
  note.textContent = 'Buscando endereço...';
  try {
    const response = await fetch(`https://viacep.com.br/ws/${cep}/json/`, { signal: AbortSignal.timeout(6000) });
    const a = await response.json();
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

form.addEventListener('input', (e) => {
  const { name } = e.target;
  if (name === 'cep') {
    const d = e.target.value.replace(/\D/g, '').slice(0, 8);
    e.target.value = d.length > 5 ? `${d.slice(0, 5)}-${d.slice(5)}` : d;
    if (d.length === 8) findCep(d); else { lookup++; $('#cep-nota').textContent = ''; }
  }
  if (name === 'pagamento') draw(); else setError(name, '');
});
form.addEventListener('submit', (e) => {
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
  const order = state.placeOrder({ nome: v('nome'), cidade: v('cidade') }, el.pagamento.value);
  if (order) location.href = `pedidos.html?novo=${order.id}`;
});
draw();
state.subscribe(draw);
initPage();
