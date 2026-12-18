/* Início: simulador de preço. */
import { $, $$, initPage, money } from '../ui.js';
import { duration, durationText, quote } from '../core.js';

const form = $('#simulador');
function draw() {
  const ids = $$('[name=servico]:checked', form).map((i) => i.value);
  const size = form.elements.porte.value;
  const q = quote(ids, size);
  $('#sim-total').textContent = money(q.total);
  $('#sim-nota').textContent = !ids.length ? 'Escolha um serviço.'
    : [duration(ids) ? `${durationText(duration(ids))} de atendimento` : 'O TaxiDog acompanha outro serviço', q.discount && `${money(q.discount)} de desconto por juntar banho e tosa`].filter(Boolean).join(', ') + '.';
  $('#sim-link').href = `agendamento.html?${new URLSearchParams({ porte: size, servicos: ids.join(',') })}`;
}
form.addEventListener('input', draw);
form.addEventListener('submit', (e) => e.preventDefault());
draw();
initPage();
