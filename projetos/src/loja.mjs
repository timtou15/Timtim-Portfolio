/* Páginas da Celulares & Cia. Edite aqui e rode npm run build. */
import { icon } from '../celulares-e-cia/js/icons.js';
import { CATEGORIES } from '../celulares-e-cia/js/products.js';

const NAV = [['index.html', 'Início'], ['produtos.html', 'Produtos'], ['monte-seu-pc.html', 'Monte seu PC'], ['comparar.html', 'Comparar'], ['pedidos.html', 'Pedidos']];
const current = (href, file) => (href === file ? ' aria-current="page"' : '');

const header = (file) => `
  <a class="skip" href="#conteudo">Pular para o conteúdo</a>
  <p class="demo-bar">Loja de demonstração: nada é vendido, cobrado ou enviado. <a href="../../index.html#portfolio">Voltar ao portfólio</a></p>
  <p id="offline" role="status" hidden>Você está sem internet. O site continua funcionando com o que já foi carregado.</p>
  <header class="site-header"><div class="wrap header-row">
    <a class="brand" href="index.html"><img src="images/logo.webp" alt="" width="46" height="46"><span>Celulares &amp; Cia</span></a>
    <nav id="menu" class="menu" aria-label="Principal">${NAV.map(([h, l]) => `<a href="${h}"${current(h, file)}>${l}</a>`).join('')}</nav>
    <div class="quick">
      <button type="button" class="search-btn" data-open-search aria-label="Buscar produtos" aria-keyshortcuts="Control+K">${icon('search')}<span>Buscar</span><kbd>Ctrl K</kbd></button>
      <button type="button" data-theme-toggle aria-label="Trocar tema">${icon('moon')}</button>
      <a href="favoritos.html"${current('favoritos.html', file)} aria-label="Favoritos">${icon('heart')}<span class="count" data-count="fav"></span></a>
      <button type="button" data-open-cart aria-label="Abrir carrinho">${icon('cart')}<span class="count" data-count="cart"></span></button>
      <button class="menu-btn" type="button" aria-expanded="false" aria-controls="menu" aria-label="Abrir menu">${icon('menu')}</button>
    </div>
  </div></header>`;

const footer = `
  <footer class="site-footer"><div class="wrap footer-grid">
    <div><h2>Celulares &amp; Cia</h2><p>Placas de vídeo, componentes, consoles e celulares. Loja fictícia criada como projeto de portfólio.</p></div>
    <div><h2>Loja</h2><ul>${Object.entries(CATEGORIES).map(([k, v]) => `<li><a href="produtos.html?categoria=${k}">${v}</a></li>`).join('')}</ul></div>
    <div><h2>Ferramentas</h2><ul><li><a href="monte-seu-pc.html">Monte seu PC</a></li><li><a href="comparar.html">Comparar produtos</a></li><li><a href="favoritos.html">Favoritos</a></li><li><a href="pedidos.html">Acompanhar pedido</a></li></ul></div>
    <div><h2>Sobre</h2><ul><li><a href="sobre.html">Como foi feito</a></li><li><a href="contato.html">Contato</a></li><li><a href="privacidade.html">Privacidade e termos</a></li><li><a href="creditos.html">Créditos das fotos</a></li><li><a href="https://github.com/timtou15/Timtim-Portfolio/tree/main/projetos">Código no GitHub</a></li></ul></div>
  </div><p class="wrap copyright">© 2022–2026 Luiz Cabral. Marcas pertencem aos seus donos. Fotos de peças do Wikimedia Commons, com <a href="creditos.html">créditos</a>.</p></footer>
  <div id="compare-bar" class="compare-bar" role="region" aria-label="Comparação" hidden></div>
  <dialog id="drawer" class="drawer" aria-labelledby="drawer-titulo"><div class="drawer-in">
    <div class="drawer-head"><h2 id="drawer-titulo">Carrinho</h2><button type="button" class="icon-btn plain" data-close aria-label="Fechar carrinho">${icon('close')}</button></div>
    <div class="drawer-body"></div></div></dialog>
  <dialog id="palette" class="palette" aria-label="Busca rápida"><div>
    <div class="palette-field">${icon('search')}<input type="text" role="combobox" aria-expanded="true" aria-controls="palette-lista" aria-autocomplete="list" aria-label="Buscar produtos e páginas" placeholder="Produto, categoria ou página" maxlength="60" autocomplete="off" spellcheck="false"><button type="button" class="icon-btn plain" data-close aria-label="Fechar busca">${icon('close')}</button></div>
    <ul id="palette-lista" role="listbox" aria-label="Resultados"></ul></div></dialog>`;

const head = (title, text = '', id = '') => `    <div class="wrap page-head"><h1 tabindex="-1"${id ? ` id="${id}"` : ''}>${title}</h1>${text ? `<p>${text}</p>` : ''}</div>\n`;
const shelf = (title, cat) => `
    <section class="block"><div class="wrap"><div class="shelf-head"><h2>${title}</h2><a href="produtos.html?categoria=${cat}">Ver todos</a></div><div class="grid" data-shelf="${cat}"></div></div></section>`;
const field = (name, label, extra = '') => `<div class="field"><label for="${name}">${label}</label><input type="text" id="${name}" name="${name}" aria-describedby="erro-${name}" ${extra}><span class="error" id="erro-${name}" data-error="${name}" role="alert"></span></div>`;
const TILES = [['placas', '3090-asus-rog-strix.webp'], ['processadores', 'pecas/ryzen-7-5800x3d.webp'], ['placas-mae', 'pecas/asus-rog-strix-z690-a.webp'], ['memorias', 'pecas/ddr5-corsair-vengeance-rgb.webp'],
  ['armazenamento', 'pecas/ssd-samsung-980-pro.webp'], ['fontes', 'pecas/fonte-bequiet-l8-530.webp'], ['refrigeracao', 'pecas/noctua-nh-u12p.webp'], ['gabinetes', 'pecas/lian-li-o11-dynamic.webp'],
  ['monitores', 'pecas/monitor-asus-proart-pa246q.webp'], ['perifericos', 'pecas/logitech-g502.webp'], ['consoles', 'ps5-fisica.webp'], ['controles', 'controle-xbox-pulse-red.webp'], ['celulares', 'iphone-13-pro-max-azul.webp'], ['acessorios', 'air-pods-pro.webp']];

const pages = [
  { file: 'index.html', title: 'Celulares &amp; Cia: placas de vídeo, componentes e consoles', description: 'Loja de demonstração com montador de PC, comparador, busca rápida e carrinho.', body: `
    <section class="hero"><div class="wrap"><div>
      <h1>Monte seu PC com peças de verdade</h1><p>Mais de 170 produtos, de Ryzen e Core a RTX e Radeon, com fotos reais e um montador que avisa quando algo não combina.</p>
      <div class="row"><a class="btn" href="monte-seu-pc.html">Montar meu PC</a><a class="btn ghost" href="produtos.html?categoria=placas">Ver placas</a></div></div></div></section>
    <div class="band"><div class="wrap perks"><p>${icon('truck')} Frete grátis acima de R$ 500</p><p>${icon('card')} 12x sem juros no cartão</p><p>${icon('tag')} 5% de desconto no Pix</p><p>${icon('check')} Seminovos revisados com garantia</p></div></div>
    <section class="block"><div class="wrap"><h2>Compre por categoria</h2><div class="cats">${TILES.map(([k, i]) => `<a href="produtos.html?categoria=${k}"><img src="images/${i}" alt="" width="200" height="120">${CATEGORIES[k]}</a>`).join('')}</div></div></section>
    <section class="block" id="vistos" hidden><div class="wrap"><div class="shelf-head"><h2>Vistos por você</h2></div><div class="grid"></div></div></section>${shelf('Placas de vídeo', 'placas')}${shelf('Processadores', 'processadores')}
    <div class="wrap"><section class="offer"><h2>Leve 3 controles, pague 2</h2><p>Misture Xbox e PlayStation como quiser. O mais barato sai de graça no carrinho.</p><a class="btn" href="produtos.html?categoria=controles">Escolher controles</a></section></div>${shelf('Periféricos', 'perifericos')}${shelf('Consoles', 'consoles')}${shelf('Celulares', 'celulares')}` },

  { file: 'produtos.html', title: 'Produtos | Celulares &amp; Cia', description: 'Catálogo com busca, filtros por categoria, marca e preço.', body: `${head('Produtos', '', 'titulo')}
    <form id="filtros" class="wrap catalog">
      <details id="painel-filtros" class="side"><summary>Filtros <span id="f-ativos"></span></summary>
        <fieldset><legend>Categoria</legend><div id="f-categorias"></div></fieldset>
        <fieldset><legend>Condição</legend><div id="f-condicao"></div></fieldset>
        <fieldset><legend>Preço</legend><p id="f-preco" class="tag"></p>
          <div class="range"><input type="range" name="de" min="0" max="9" value="0" aria-label="Preço mínimo"><input type="range" name="ate" min="0" max="9" value="9" aria-label="Preço máximo"></div></fieldset>
        <fieldset><legend>Marca</legend><div id="f-marcas"></div></fieldset>
        <button type="button" class="linkish" data-clear>Limpar filtros</button>
      </details>
      <div>
        <div class="toolbar">
          <div><label for="busca">Buscar</label><input id="busca" name="busca" type="text" maxlength="60" autocomplete="off" placeholder="Aceita erro de digitação"></div>
          <div><label for="ordem">Ordenar</label><select id="ordem" name="ordem"><option value="">Destaques</option><option value="menor">Menor preço</option><option value="maior">Maior preço</option><option value="nome">Nome</option></select></div>
        </div>
        <p id="contagem" class="tag" role="status"></p>
        <div id="catalogo" class="grid"></div>
        <button type="button" id="mais" class="btn ghost more" hidden></button>
      </div>
    </form>` },

  { file: 'produto.html', title: 'Produto | Celulares &amp; Cia', description: 'Fotos, preço, ficha técnica e avaliações.', body: `
    <div class="wrap" id="produto"></div>
    <div id="extras">
      <section class="block"><div class="wrap two">
        <div><h2>Avaliações</h2><div id="lista-avaliacoes"></div></div>
        <form id="avaliar" class="panel" novalidate><h2>Escreva a sua</h2><p class="tag">Fica salva só neste navegador.</p>
          <fieldset class="rate"><legend>Nota</legend>${[5, 4, 3, 2, 1].map((n) => `<input type="radio" id="nota-${n}" name="estrelas" value="${n}"><label for="nota-${n}" title="${n} de 5">${icon('star')}<span class="visually-hidden">${n} de 5</span></label>`).join('')}</fieldset>
          <div class="field"><label for="nome">Seu nome</label><input type="text" id="nome" name="nome" maxlength="40" autocomplete="name"></div>
          <div class="field"><label for="texto">Comentário</label><textarea id="texto" name="texto" rows="3" maxlength="500"></textarea></div>
          <p class="error" role="alert"></p><button class="btn">Publicar avaliação</button></form>
      </div></section>
      <section class="block"><div class="wrap"><div class="shelf-head"><h2>Parecidos</h2></div><div class="grid" id="parecidos"></div></div></section>
    </div>` },

  { file: 'monte-seu-pc.html', title: 'Monte seu PC | Celulares &amp; Cia', description: 'Escolha as peças e veja na hora se elas combinam.', body: `${head('Monte seu PC', 'Escolha as peças em qualquer ordem. O site confere soquete, memória, formato do gabinete, tamanho da placa de vídeo, refrigeração e fonte.')}
    <section class="wrap presets" aria-labelledby="prontas-titulo"><h2 id="prontas-titulo">Comece por uma montagem pronta</h2><div id="prontas" class="preset-row"></div></section>
    <div class="wrap builder-tools"><label class="check"><input type="checkbox" id="so-combina" checked> Esconder o que não combina</label>
      <div><label for="ordem-pecas">Ordenar</label><select id="ordem-pecas"><option value="menor">Menor preço</option><option value="maior">Maior preço</option><option value="nome">Nome</option></select></div></div>
    <div class="wrap builder">
      <form id="montagem"></form>
      <aside class="summary"><h2>Sua montagem</h2><div id="resultado"></div><p id="status" class="visually-hidden" role="status"></p>
        <button type="button" id="comprar" class="btn">Pôr tudo no carrinho</button>
        <div class="row"><button type="button" id="copiar" class="linkish">Copiar link</button><button type="button" id="limpar" class="linkish">Recomeçar</button></div></aside>
    </div>` },

  { file: 'comparar.html', title: 'Comparar | Celulares &amp; Cia', description: 'Até quatro produtos lado a lado.', body: `${head('Comparar produtos', 'Até quatro lado a lado. As linhas com diferença ficam destacadas.')}
    <div class="wrap"><div id="opcoes" class="row compare-options"><label class="check"><input type="checkbox" id="so-diferencas"> Mostrar só as diferenças</label><button type="button" id="copiar" class="linkish">Copiar link</button></div><div id="comparador"></div></div>` },

  { file: 'carrinho.html', title: 'Carrinho | Celulares &amp; Cia', description: 'Itens, cupom e total da compra.', body: `${head('Carrinho')}    <div class="wrap" id="carrinho"></div>` },

  { file: 'finalizar.html', title: 'Finalizar compra | Celulares &amp; Cia', description: 'Entrega e pagamento simulados.', body: `${head('Finalizar compra', 'Compra simulada. Não pedimos dados de cartão e nada é cobrado.')}
    <div class="wrap" id="caixa"><form id="finalizar" class="cart-grid" novalidate>
      <div>
        <fieldset><legend>Entrega</legend>${field('nome', 'Nome de quem recebe', 'maxlength="60" autocomplete="name"')}
          ${field('cep', 'CEP', 'inputmode="numeric" autocomplete="postal-code" placeholder="00000-000"')}<p id="cep-nota" class="tag" role="status"></p>
          ${field('rua', 'Rua', 'maxlength="100" autocomplete="address-line1"')}
          <div class="pair">${field('numero', 'Número', 'maxlength="10"')}${field('cidade', 'Cidade e estado', 'maxlength="60"')}</div></fieldset>
        <fieldset><legend>Pagamento simulado</legend>
          <label class="pay"><input type="radio" name="pagamento" value="pix" checked> Pix, com 5% de desconto</label>
          <label class="pay"><input type="radio" name="pagamento" value="cartao"> Cartão, em 12x sem juros</label>
          <label class="pay"><input type="radio" name="pagamento" value="boleto"> Boleto</label></fieldset>
      </div>
      <aside class="summary"><h2>Seu pedido</h2><div id="resumo"></div><button class="btn" type="submit">Confirmar pedido</button></aside>
    </form></div>` },

  { file: 'pedidos.html', title: 'Pedidos | Celulares &amp; Cia', description: 'Acompanhe seus pedidos simulados.', body: `${head('Pedidos', 'As etapas avançam sozinhas, em ritmo acelerado: a entrega simulada leva 30 minutos.')}    <div class="wrap" id="pedidos"></div>` },
  { file: 'favoritos.html', title: 'Favoritos | Celulares &amp; Cia', description: 'Produtos que você guardou.', body: `${head('Favoritos')}    <div class="wrap" id="favoritos"></div>` },

  { file: 'sobre.html', script: 'simples', title: 'Como foi feito | Celulares &amp; Cia', description: 'A história e a parte técnica deste projeto.', body: `${head('Como foi feito')}
    <div class="wrap prose">
      <p>A Celulares &amp; Cia é uma loja fictícia. A primeira versão, de 2022, era só visual. Esta é uma reescrita em HTML, CSS e JavaScript, sem framework e sem servidor.</p>
      <h2>O que olhar</h2>
      <ul>
        <li><b><a href="monte-seu-pc.html">Monte seu PC</a>:</b> confere soquete, memória, formato do gabinete, comprimento da placa de vídeo, cooler e fonte. Esconde o que não combina, indica a resolução de jogo e tem três montagens prontas. As regras são funções puras, com testes automáticos.</li>
        <li><b>Fotos reais:</b> 150 fotos de peças vindas do Wikimedia Commons, com autor e licença em cada uma.</li>
        <li><b>Seminovos:</b> modelos fora de linha aparecem marcados e têm filtro próprio no catálogo.</li>
        <li><b>Busca rápida:</b> aperte Ctrl K em qualquer página. Ela aceita erro de digitação e funciona só com o teclado.</li>
        <li><b><a href="produtos.html">Catálogo</a>:</b> cada filtro mostra quantos produtos sobram, e a combinação fica no endereço da página.</li>
        <li><b><a href="comparar.html">Comparador</a>:</b> até quatro produtos, com as diferenças destacadas e link para compartilhar.</li>
        <li><b>Sem internet:</b> um service worker guarda as páginas já na primeira visita.</li>
      </ul>
      <h2>Escolhas técnicas</h2>
      <ul>
        <li>Módulos JavaScript nativos, um por página, com regras, estado e interface separados.</li>
        <li>As páginas são HTML pronto, gerado por um script próprio, então menu e rodapé aparecem mesmo sem JavaScript.</li>
        <li>Carrinho lateral e busca usam o elemento <code>dialog</code>, que cuida do foco e da tecla Esc.</li>
        <li>Transição animada entre páginas com a View Transitions API, desligada para quem prefere menos movimento.</li>
        <li>Tema claro e escuro, que segue o sistema até você escolher.</li>
      </ul>
      <p><a class="btn" href="https://github.com/timtou15/Timtim-Portfolio/tree/main/projetos">Ver o código</a></p></div>` },

  { file: 'contato.html', title: 'Contato | Celulares &amp; Cia', description: 'Fale com a loja.', body: `${head('Contato')}
    <div class="wrap two">
      <div><h2>Informações</h2><ul class="info"><li>Rua Você Não Sabe, 55, Nem Eu, SP</li><li>(11) 0000-0000</li><li>contato@celularesecia.example</li><li>Segunda a sábado, das 10h às 18h</li></ul><p class="tag">Endereço, telefone e e-mail são fictícios.</p></div>
      <form id="form-contato">
        <div class="field"><label for="nome">Seu nome</label><input type="text" id="nome" name="nome" required maxlength="60" autocomplete="name"></div>
        <div class="field"><label for="email">E-mail (opcional)</label><input type="email" id="email" name="email" autocomplete="email"></div>
        <div class="field"><label for="mensagem">Mensagem</label><textarea id="mensagem" name="mensagem" rows="5" required maxlength="1000"></textarea></div>
        <button class="btn" type="submit">Enviar mensagem</button><p id="contato-ok" role="status"></p></form></div>` },

  { file: 'creditos.html', title: 'Créditos das fotos | Celulares &amp; Cia', description: 'Autor e licença de cada foto real do catálogo.', body: `${head('Créditos das fotos', '<span id="total-fotos"></span> fotos de voluntários do Wikimedia Commons, usadas sob licenças livres. Clique no nome do autor para ver a foto original.')}
    <div class="wrap" id="creditos"></div>` },

  { file: 'privacidade.html', script: 'simples', title: 'Privacidade e termos | Celulares &amp; Cia', description: 'Como esta loja de demonstração trata seus dados.', body: `${head('Privacidade e termos')}
    <div class="wrap prose">
      <p>Esta loja é um projeto de portfólio. Produtos, preços e pedidos são simulados: nada é vendido, cobrado ou enviado.</p>
      <h2>Seus dados</h2><p>Carrinho, favoritos, avaliações, comparações e pedidos ficam só no seu navegador. Para apagar tudo, limpe os dados do site. O site nunca pede dados de cartão.</p>
      <h2>Serviços externos</h2><p>O CEP digitado na finalização é consultado no ViaCEP. As fontes vêm do Google Fonts. Esses serviços recebem o endereço IP de quem acessa.</p>
      <h2>Marcas e fotos</h2><p>Nomes de produtos pertencem às suas marcas e aparecem aqui só para ilustrar o catálogo. Não há vínculo com os fabricantes.</p><p>As fotos de peças, periféricos e consoles retrô são de voluntários do Wikimedia Commons, usadas sob licenças livres. Autor e licença aparecem embaixo de cada foto e na página de <a href="creditos.html">créditos</a>.</p></div>` }
];

export default {
  dir: 'celulares-e-cia', name: 'Celulares & Cia', color: '#0e0b0c', icon: 'images/logo.webp',
  cover: 'https://timtou15.github.io/Timtim-Portfolio/images/portfolio/celulares-e-cia.jpg',
  icons: [{ src: 'images/app-192.png', sizes: '192x192', type: 'image/png' }, { src: 'images/app-512.png', sizes: '512x512', type: 'image/png' }],
  fonts: 'https://fonts.googleapis.com/css2?family=Saira:wght@400;500;600&family=Saira+Condensed:wght@600;700&display=swap',
  header, footer, pages
};
