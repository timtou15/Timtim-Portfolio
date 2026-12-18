/* Contato de demonstração: valida e responde, mas não envia. */
import { $, initPage } from '../ui.js';

const form = $('#form-contato');
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const name = form.nome.value.trim();
  const ok = $('#contato-ok');
  if (!name || !form.mensagem.value.trim()) { ok.textContent = 'Preencha o nome e a mensagem.'; return; }
  ok.textContent = `Obrigado, ${name}! Como este site é uma demonstração, a mensagem não foi enviada a ninguém. Para falar com o autor, use o formulário do portfólio.`;
  form.reset();
});
initPage();
