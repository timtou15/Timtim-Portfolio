/* Páginas do Pet Shop Mania. Edite aqui e rode npm run build. */
import { icon } from '../pet-shop-mania/js/icons.js';
import { GROUPS, SERVICES, SIZES, durationText } from '../pet-shop-mania/js/core.js';

const NAV = [['index.html', 'Início'], ['servicos.html', 'Serviços'], ['agendamento.html', 'Agendar'], ['meus-agendamentos.html', 'Meus horários'], ['meus-pets.html', 'Meus pets'], ['painel.html', 'Painel'], ['encontre.html', 'Nos encontre']];
// O build roda em qualquer sistema, então o preço é formatado sem depender do idioma da máquina
const money = (n) => `R$ ${n.toFixed(2).replace('.', ',')}`;

const header = (file) => `
  <a class="skip" href="#conteudo">Pular para o conteúdo</a>
  <p class="demo-bar">Site de demonstração: o pet shop é fictício e o que você digitar fica só no seu navegador. <a href="../../index.html#portfolio">Voltar ao portfólio</a></p>
  <p id="offline" role="status" hidden>Você está sem internet. O site continua funcionando com o que já foi carregado.</p>
  <header class="site-header"><div class="wrap header-row">
    <a class="brand" href="index.html"><img src="images/logo-para-head.webp" alt="" width="40" height="40"><span>Pet Shop Mania</span></a>
    <nav id="menu" class="menu" aria-label="Principal">${NAV.map(([h, l]) => `<a href="${h}"${h === file ? ' aria-current="page"' : ''}>${l}</a>`).join('')}</nav>
    <button type="button" class="round" data-theme-toggle aria-label="Trocar tema">${icon('moon')}</button>
    <button class="round menu-btn" type="button" aria-expanded="false" aria-controls="menu" aria-label="Abrir menu">${icon('menu')}</button>
  </div></header>`;

const footer = `
  <footer class="site-footer"><div class="wrap footer-grid">
    <div><h2>Pet Shop Mania</h2><p>Seu cachorro sai um gato. O gato, mais gato ainda.</p></div>
    <div><h2>Contato</h2><ul><li>${icon('pin')} Av. Tchurusbango Tchurusbengue, 66, São Paulo</li><li>${icon('phone')} (11) 0000-0000</li><li>${icon('clock')} Segunda a sábado, das 10h às 18h</li></ul></div>
    <div><h2>Sobre</h2><ul><li><a href="sobre.html">Como foi feito</a></li><li><a href="painel.html">Painel da equipe</a></li><li><a href="privacidade.html">Privacidade e termos</a></li><li><a href="https://github.com/timtou15/Timtim-Portfolio/tree/main/projetos">Código no GitHub</a></li></ul></div>
  </div><p class="wrap copyright">© 2023–2026 Luiz Cabral. Projeto de portfólio.</p></footer>`;

const head = (title, text, id = '') => `    <div class="page-head"><div class="wrap"><h1${id ? ` id="${id}"` : ''}>${title}</h1><p>${text}</p></div></div>\n`;
const field = (name, label, extra = '', type = 'text') => `<div class="field"><label for="${name}">${label}</label><input type="${type}" id="${name}" name="${name}" aria-describedby="erro-${name}" ${extra}><span class="error" id="erro-${name}" data-error="${name}" role="alert"></span></div>`;
const choice = (type, name, value, title, small, checked = false) => `<label class="choice"><input type="${type}" name="${name}" value="${value}"${checked ? ' checked' : ''}><span><b>${title}</b><small${type === 'checkbox' && !small ? ` data-price="${value}"` : ''}>${small}</small></span></label>`;
const sizes = (checked) => Object.entries(SIZES).map(([k, v]) => choice('radio', 'porte', k, v.name, v.range, k === checked)).join('');
const price = (s) => `<p class="price">${s.price.pequeno === s.price.grande ? '' : '<span>a partir de</span> '}${money(s.price.pequeno)}</p>`;
const card = (s, full) => `
        <article class="service" id="${s.id}" data-group="${s.group}"><img src="images/${full ? s.photo : s.img}" alt="" width="360" height="240" loading="lazy">
          <div class="service-body"><h3>${s.name}</h3><p>${s.short}</p>${full ? `<ul class="ticks">${s.includes.map((i) => `<li>${i}</li>`).join('')}</ul><p class="hint">${s.minutes ? durationText(s.minutes) : 'Não ocupa horário na agenda'}</p>` : ''}${price(s)}
          <a class="btn${full ? '' : ' ghost'}" href="agendamento.html?servico=${s.id}">Agendar<span class="visually-hidden"> ${s.name}</span></a></div></article>`;
const STEPS = ['Pet', 'Serviços', 'Dia e horário', 'Seus dados'];

const pages = [
  { file: 'index.html', title: 'Pet Shop Mania: banho, tosa, veterinário e TaxiDog', description: 'Banho, tosa, vacina, adestramento e TaxiDog com agendamento online. Projeto de demonstração.', body: `
    <section class="hero"><div class="wrap">
      <div><h1>Seu cachorro sai <em>um gato</em></h1><p>Banho, tosa, veterinário e carona para o seu pet. Você vê o preço antes de marcar.</p>
        <div class="row"><a class="btn" href="agendamento.html">Agendar horário</a><a class="btn ghost" href="servicos.html">Ver serviços</a></div><span class="open-tag" data-open></span></div>
      <img src="images/hero1.webp" alt="Filhote de pelo dourado, de boca aberta" width="1500" height="924">
    </div></section>
    <section class="block cream"><div class="wrap"><h2>Quanto fica?</h2><p class="lead">Escolha o porte e os serviços. Banho e tosa na mesma visita têm 10% de desconto.</p>
      <form id="simulador" class="sim">
        <div><fieldset><legend>Porte</legend><div class="choices">${sizes('pequeno')}</div></fieldset>
          <fieldset><legend>Serviços</legend><div class="chips">${SERVICES.map((s) => `<label><input type="checkbox" name="servico" value="${s.id}"${s.id === 'banho' ? ' checked' : ''}><span>${s.name}</span></label>`).join('')}</div></fieldset></div>
        <div class="sim-result"><output id="sim-total">${money(50)}</output><p id="sim-nota" role="status"></p><a id="sim-link" class="btn" href="agendamento.html">Agendar assim</a></div>
      </form></div></section>
    <section class="block"><div class="wrap"><h2>Tudo que fazemos de melhor</h2><p class="lead">Escolha um serviço ou junte vários na mesma visita. <a href="servicos.html">Ver os ${SERVICES.length} serviços</a></p>
      <div class="services">${['banho', 'tosa', 'veterinario', 'taxidog'].map((id) => card(SERVICES.find((s) => s.id === id))).join('')}
      </div></div></section>
    <section class="block cream"><div class="wrap"><h2>Como funciona</h2><p class="lead">Tudo pelo site, do horário ao cancelamento.</p>
      <ol class="steps"><li><h3>Conte sobre o pet</h3><p>Guarde o perfil em <a href="meus-pets.html">Meus pets</a> e preencha só uma vez.</p></li>
        <li><h3>Escolha o horário</h3><p>O calendário só libera horários em que cabe o atendimento inteiro.</p></li>
        <li><h3>Traga ou chame o TaxiDog</h3><p>Mudou de ideia? Remarque ou cancele em <a href="meus-agendamentos.html">Meus horários</a>.</p></li></ol></div></section>
    <section class="block"><div class="wrap"><h2>Perguntas frequentes</h2>
      <details name="faq"><summary>Vocês atendem gatos?</summary><p>Sim. Na hora de agendar, escolha Gato.</p></details>
      <details name="faq"><summary>Posso marcar banho e tosa juntos?</summary><p>Pode, e sai 10% mais barato. A agenda soma o tempo dos dois e só libera horários em que cabe tudo.</p></details>
      <details name="faq"><summary>Meu pet tem alergia. Como aviso?</summary><p>Marque a opção de alergia no agendamento, ou anote no perfil dele em Meus pets.</p></details>
      <details name="faq"><summary>Dá para cancelar?</summary><p>Dá, em Meus horários, sem custo.</p></details></div></section>` },

  { file: 'servicos.html', title: 'Serviços e preços | Pet Shop Mania', description: 'Nove serviços para cães e gatos, com preços por porte.', body: `${head('Serviços e preços', 'O preço depende do porte do pet. Você vê o total antes de confirmar.')}
    <section class="block"><div class="wrap"><div class="chips filter" role="group" aria-label="Tipo de serviço">${[['', 'Todos'], ...Object.entries(GROUPS)].map(([k, v]) => `<button type="button" data-filter="${k}" aria-pressed="${!k}">${v}</button>`).join('')}</div>
      <div class="services full">${SERVICES.map((s) => card(s, true)).join('')}
      </div></div></section>
    <section class="block cream"><div class="wrap"><h2>Tabela por porte</h2><p class="lead">Pequeno até 10 kg, médio de 10 a 25 kg, grande acima de 25 kg.</p>
      <div class="table-scroll" tabindex="0" role="region" aria-label="Tabela de preços"><table class="prices"><thead><tr><th scope="col">Serviço</th><th scope="col">Duração</th>${Object.values(SIZES).map((s) => `<th scope="col">${s.name}</th>`).join('')}</tr></thead>
      <tbody>${SERVICES.map((s) => `<tr><th scope="row">${s.name}</th><td>${s.minutes ? durationText(s.minutes) : 'Extra'}</td>${Object.keys(SIZES).map((k) => `<td>${money(s.price[k])}</td>`).join('')}</tr>`).join('')}</tbody></table></div></div></section>` },

  { file: 'agendamento.html', title: 'Agendar horário | Pet Shop Mania', description: 'Escolha o serviço, o dia e o horário para o seu pet.', body: `
    <div id="agenda">${head('Agendar horário', 'Atendemos de segunda a sábado, das 10h às 18h.', 'titulo-agenda')}
      <section class="block"><div class="wrap"><ol id="etapas" class="stepper">${STEPS.map((s, i) => `<li><button type="button"><span>${i + 1}</span> ${s}</button></li>`).join('')}</ol>
      <form id="form-agenda" class="booking-grid" novalidate><div>
        <fieldset data-step><legend tabindex="-1">Quem vem?</legend>
          <div id="pets-salvos" hidden><p class="hint">Toque em um pet salvo ou preencha abaixo.</p><div class="choices"></div></div>
          <div class="pair"><div class="field"><label for="especie">Cachorro ou gato?</label><select id="especie" name="especie"><option>Cachorro</option><option>Gato</option></select></div>${field('pet', 'Nome do pet', 'maxlength="40" autocomplete="off"')}</div>
          <p class="label" id="rotulo-porte">Porte</p><div class="choices" role="radiogroup" aria-labelledby="rotulo-porte">${sizes()}</div><span class="error" data-error="porte" role="alert"></span>
          <label class="check"><input type="checkbox" name="temAlergia"> Possui alguma alergia</label>
          <div id="campo-alergia" hidden>${field('alergia', 'Descreva a alergia', 'maxlength="120"')}</div></fieldset>
        <fieldset data-step hidden><legend tabindex="-1">O que vamos fazer?</legend>
          <div class="choices wide">${SERVICES.map((s) => choice('checkbox', 'servico', s.id, s.name, '')).join('')}</div><span class="error" data-error="servico" role="alert"></span>
          <div id="campo-endereco" hidden>${field('endereco', 'Endereço para buscar o pet', 'maxlength="120" autocomplete="street-address"')}</div></fieldset>
        <fieldset data-step hidden><legend tabindex="-1">Quando?</legend>
          <div class="when-grid"><div><div id="calendario" class="calendar"></div><span class="error" data-error="data" role="alert"></span></div>
          <div><div id="horarios" role="radiogroup" aria-label="Horários"></div><span class="error" data-error="hora" role="alert"></span></div></div></fieldset>
        <fieldset data-step hidden><legend tabindex="-1">Como falamos com você?</legend>${field('tutor', 'Seu nome', 'maxlength="60" autocomplete="name"')}${field('telefone', 'Telefone com DDD', 'autocomplete="tel-national" inputmode="numeric"', 'tel')}</fieldset>
        <div class="row"><button type="button" id="voltar" class="btn ghost" hidden>Voltar</button><button type="submit" id="avancar" class="btn">Continuar</button></div></div>
        <aside class="summary"><h2>Resumo</h2><dl id="resumo"></dl><p class="sum"><span>Total</span><span id="total"></span></p><p class="hint">Pagamento no dia, na loja.</p></aside>
      </form></div></section></div>
    <div id="sucesso" class="wrap done" hidden><span class="tick"></span><h1 tabindex="-1">Horário marcado</h1><p id="sucesso-texto"></p>
      <div class="row"><button id="baixar-ics" class="btn" type="button">Pôr na minha agenda</button><button id="guardar-pet" class="btn ghost" type="button">Guardar em Meus pets</button><a class="btn ghost" href="meus-agendamentos.html">Ver meus horários</a></div></div>` },

  { file: 'meus-agendamentos.html', title: 'Meus horários | Pet Shop Mania', description: 'Veja, remarque ou cancele os horários do seu pet.', body: `${head('Meus horários', 'Ficam salvos só neste navegador.')}    <section class="block"><div class="wrap" id="lista"></div></section>` },

  { file: 'meus-pets.html', title: 'Meus pets | Pet Shop Mania', description: 'Perfil, foto e carteira de vacinas do seu pet.', body: `${head('Meus pets', 'Perfil, foto e vacinas, guardados só neste navegador.')}
    <section class="block"><div class="wrap"><button type="button" id="novo" class="btn" data-new hidden>Cadastrar outro pet</button><div id="pets" class="pets"></div></div></section>
    <datalist id="vacinas"><option>V8 ou V10</option><option>Antirrábica</option><option>Gripe canina</option><option>Giárdia</option><option>V4 felina</option></datalist>
    <dialog id="editar" class="modal" aria-labelledby="editar-titulo"><form id="form-pet" novalidate>
      <div class="modal-head"><h2 id="editar-titulo">Novo pet</h2><button type="button" class="round" data-close aria-label="Fechar">${icon('close')}</button></div>
      <div class="photo-row"><div id="previa"></div><div><label class="btn ghost small" for="foto">Escolher foto</label><input type="file" id="foto" name="foto" accept="image/*" class="visually-hidden"><button type="button" id="tirar-foto" class="linkish" hidden>Tirar foto</button><p class="hint">A foto não sai do seu aparelho.</p><span class="error" data-error="foto" role="alert"></span></div></div>
      ${field('nome', 'Nome', 'maxlength="40" autocomplete="off"')}
      <div class="pair"><div class="field"><label for="especie">Espécie</label><select id="especie" name="especie"><option>Cachorro</option><option>Gato</option></select></div>
      <div class="field"><label for="porte">Porte</label><select id="porte" name="porte">${Object.entries(SIZES).map(([k, v]) => `<option value="${k}">${v.name}, ${v.range}</option>`).join('')}</select></div></div>
      ${field('alergia', 'Alergias (opcional)', 'maxlength="120"')}
      <button class="btn">Guardar</button></form></dialog>` },

  { file: 'painel.html', title: 'Painel da equipe | Pet Shop Mania', description: 'Agenda da semana com arrastar e soltar e indicadores.', body: `${head('Painel da equipe', 'Arraste um atendimento para mudar o horário. Pelo teclado, use Tab e as setas. Os dados são de exemplo, e os seus agendamentos aparecem em laranja.')}
    <section class="block tight"><div class="wrap">
      <div class="board-head"><div class="row"><button type="button" id="anterior" class="round" aria-label="Semana anterior"></button><h2 id="semana" aria-live="polite"></h2><button type="button" id="proxima" class="round" aria-label="Próxima semana"></button></div>
        <div class="row"><button type="button" id="restaurar" class="linkish" hidden>Restaurar exemplos</button><button type="button" id="hoje" class="btn ghost small">Esta semana</button></div></div>
      <div class="board-scroll"><div id="quadro" class="board"></div></div><p id="aviso" class="visually-hidden" role="status"></p>
      <dl id="numeros" class="numbers"></dl>
      <div id="graficos" class="charts">
        <figure><figcaption>Receita prevista por dia</figcaption><div id="g-receita" aria-hidden="true"></div>
          <details><summary>Ver como tabela</summary><table><thead><tr><th scope="col">Dia</th><th scope="col">Receita</th><th scope="col">Atendimentos</th></tr></thead><tbody id="t-receita"></tbody></table></details></figure>
        <figure><figcaption>Serviços mais pedidos na semana</figcaption><div id="g-servicos"></div></figure>
      </div></div></section>
    <div id="dica" class="tip" hidden></div>
    <dialog id="detalhe" class="modal" aria-labelledby="detalhe-titulo"><div><div class="modal-head"><h2 id="detalhe-titulo"></h2><button type="button" class="round" data-close aria-label="Fechar">${icon('close')}</button></div><div id="detalhe-corpo"></div></div></dialog>` },

  { file: 'encontre.html', title: 'Nos encontre | Pet Shop Mania', description: 'Endereço, horário e contato do Pet Shop Mania.', body: `${head('Nos encontre', 'É perto de todo mundo. Pelo menos na nossa imaginação.')}
    <section class="block"><div class="wrap two"><div><h2>Informações</h2><ul class="info"><li>${icon('pin')} Av. Tchurusbango Tchurusbengue, 66, São Paulo</li><li>${icon('phone')} (11) 0000-0000</li><li>${icon('mail')} contato@petshopmania.example</li><li>${icon('clock')} Segunda a sábado, das 10h às 18h</li></ul><span class="open-tag" data-open></span></div>
      <div><iframe title="Mapa do bairro da Liberdade, em São Paulo" loading="lazy" src="https://www.openstreetmap.org/export/embed.html?bbox=-46.6450%2C-23.5690%2C-46.6250%2C-23.5510&amp;layer=mapnik"></iframe><p class="hint">O endereço é inventado. O mapa mostra a Liberdade, em São Paulo.</p></div></div></section>
    <section class="block cream"><div class="wrap two"><div><h2>O que você tem a dizer?</h2><p class="lead">Dúvida, elogio ou bronca.</p></div>
      <form id="form-contato"><div class="field"><label for="nome">Seu nome</label><input type="text" id="nome" name="nome" required maxlength="60" autocomplete="name"></div>
        <div class="field"><label for="email">E-mail (opcional)</label><input type="email" id="email" name="email" autocomplete="email"></div>
        <div class="field"><label for="mensagem">Mensagem</label><textarea id="mensagem" name="mensagem" rows="5" required maxlength="1000"></textarea></div>
        <button class="btn" type="submit">Enviar mensagem</button><p id="contato-ok" role="status"></p></form></div></section>` },

  { file: 'sobre.html', script: 'simples', title: 'Como foi feito | Pet Shop Mania', description: 'A história e a parte técnica deste projeto.', body: `${head('Como foi feito', 'HTML, CSS e JavaScript, sem framework e sem servidor.')}
    <section class="block"><div class="wrap prose">
      <p>O Pet Shop Mania nasceu em 2023 como um site visual. Esta reescrita transformou a ideia em um sistema de agendamento completo que roda inteiro no navegador.</p>
      <h2>O que olhar</h2><ul>
        <li><b><a href="agendamento.html">Agendamento</a>:</b> quatro etapas, calendário próprio que funciona pelo teclado e rascunho salvo se você sair no meio.</li>
        <li><b><a href="painel.html">Painel da equipe</a>:</b> agenda com arrastar e soltar, desfazer e gráficos feitos só com HTML e CSS.</li>
        <li><b><a href="meus-pets.html">Meus pets</a>:</b> foto cortada e reduzida no próprio aparelho, e aviso de vacina vencendo.</li>
        <li><b>Sem internet:</b> depois da primeira visita, as páginas abrem mesmo desconectado.</li></ul>
      <h2>Escolhas técnicas</h2><ul>
        <li>As regras de preço, horário e conflito são funções puras, com testes automáticos que rodam no Node.</li>
        <li>Módulos JavaScript nativos, um por página. O código comum é compartilhado com o projeto Celulares &amp; Cia.</li>
        <li>As páginas são HTML pronto, gerado por um script próprio, sem dependências.</li>
        <li>Tema claro e escuro, foco visível, textos para leitores de tela e menos movimento para quem prefere assim.</li></ul>
      <p><a class="btn" href="https://github.com/timtou15/Timtim-Portfolio/tree/main/projetos">Ver o código</a></p></div></section>` },

  { file: 'privacidade.html', script: 'simples', title: 'Privacidade e termos | Pet Shop Mania', description: 'Como este site de demonstração trata seus dados.', body: `${head('Privacidade e termos', 'Curto, porque este site não envia seus dados a ninguém.')}
    <section class="block"><div class="wrap prose">
      <p>O Pet Shop Mania é um projeto de portfólio. A loja, o endereço, o telefone e os preços são fictícios, e nenhum atendimento será realizado.</p>
      <h2>Seus dados</h2><p>Agendamentos, rascunho, perfis e fotos dos pets ficam no armazenamento local do seu navegador. Para apagar, use os botões de <a href="meus-agendamentos.html">Meus horários</a> e <a href="meus-pets.html">Meus pets</a> ou limpe os dados do site.</p>
      <h2>Serviços externos</h2><p>As fontes vêm do Google Fonts e o mapa vem do OpenStreetMap. Esses serviços recebem o endereço IP de quem abre a página, como em qualquer acesso.</p></div></section>` }
];

export default {
  dir: 'pet-shop-mania', name: 'Pet Shop Mania', color: '#f7941d', icon: 'images/logo-para-head.webp',
  cover: 'https://timtou15.github.io/Timtim-Portfolio/images/portfolio/pet-shop-mania.jpg',
  icons: [{ src: 'images/app-192.png', sizes: '192x192', type: 'image/png' }, { src: 'images/app-512.png', sizes: '512x512', type: 'image/png' }],
  fonts: 'https://fonts.googleapis.com/css2?family=Baloo+2:wght@700&family=Nunito:wght@400;600;700;800&display=swap',
  header, footer, pages
};
