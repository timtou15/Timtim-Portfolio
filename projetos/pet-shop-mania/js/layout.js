/* Cabeçalho, rodapé e ícones compartilhados por todas as páginas. */
(function () {
  const ICONS = {
    calendar: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    pin: '<path d="M12 21s7-6.2 7-11.500A7 7 0 0 0 5 9.500C5 14.800 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.500"/>',
    phone: '<path d="M5 4h4l1.500 5-2.200 1.500a12 12 0 0 0 5.200 5.200L15 13.500l5 1.500v4a1.500 1.500 0 0 1-1.600 1.500A16 16 0 0 1 3.500 5.600 1.500 1.500 0 0 1 5 4z"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7.500 8 6 8-6"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    check: '<circle cx="12" cy="12" r="9"/><path d="m8 12.500 2.800 2.800L16 9.500"/>'
  };
  const icon = (name) =>
    `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ''}</svg>`;

  const PAGES = [
    ['index.html', 'Início'],
    ['servicos.html', 'Serviços'],
    ['agendamento.html', 'Agendar'],
    ['encontre.html', 'Nos encontre'],
    ['meus-agendamentos.html', 'Meus agendamentos']
  ];
  const here = location.pathname.split('/').pop() || 'index.html';

  window.PetLayout = {
    icon,
    header() {
      document.write(`
        <a class="skip" href="#conteudo">Pular para o conteúdo</a>
        <p class="demo-bar">Site de demonstração: o pet shop é fictício e o que você digitar fica só no seu navegador. <a href="../../index.html#portfolio">Voltar ao portfólio</a></p>
        <header class="site-header">
          <div class="wrap header-row">
            <a class="brand" href="index.html"><img src="images/logo-para-head.webp" alt="" width="40" height="40"><span>Pet Shop Mania</span></a>
            <button class="menu-btn" type="button" aria-expanded="false" aria-controls="menu" aria-label="Abrir menu">${icon('menu')}</button>
            <nav id="menu" class="menu" aria-label="Principal">
              ${PAGES.map(([href, label]) => `<a href="${href}"${href === here ? ' aria-current="page"' : ''}>${label}</a>`).join('')}
            </nav>
          </div>
        </header>`);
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
    },
    footer() {
      document.write(`
        <footer class="site-footer">
          <div class="wrap footer-grid">
            <div><h2>Pet Shop Mania</h2><p>Seu cachorro sai um gato. O gato, mais gato ainda.</p></div>
            <div><h2>Contato</h2><ul>
              <li>${icon('pin')} Av. Tchurusbango Tchurusbengue, 66, São Paulo</li>
              <li>${icon('phone')} (11) 0000-0000</li>
              <li>${icon('clock')} Segunda a sábado, das 10h às 18h</li></ul></div>
            <div><h2>Navegue</h2><ul>
              <li><a href="servicos.html">Serviços e preços</a></li>
              <li><a href="agendamento.html">Agendar horário</a></li>
              <li><a href="encontre.html">Como chegar</a></li>
              <li><a href="privacidade.html">Privacidade e termos</a></li></ul></div>
          </div>
          <p class="wrap copyright">© 2023–${new Date().getFullYear()} Luiz Cabral. Projeto de portfólio.</p>
        </footer>
        <div id="toast" class="toast" role="status" aria-live="polite"></div>`);
      document.querySelectorAll('[data-icon]').forEach((el) => { el.innerHTML = icon(el.dataset.icon); });
    }
  };
})();
