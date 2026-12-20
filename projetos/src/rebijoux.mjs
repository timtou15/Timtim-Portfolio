/* Páginas da Rebijoux em francês, inglês e português. Edite aqui e rode npm run build.
   Cada texto é escrito nos três idiomas, lado a lado: l('francês', 'inglês', 'português'). */
import { readFileSync } from 'node:fs';
import { KINDS, PIECES, photo } from '../rebijoux/js/collection.js';
import { LOT, RING, TITLES, reference } from '../rebijoux/js/core.js';
import { PRIVATE } from './rebijoux-docs.mjs';

const SITE = 'https://timtou15.github.io/Timtim-Portfolio/projetos/rebijoux/';
const logo = readFileSync(new URL('../rebijoux/images/logo.svg', import.meta.url), 'utf8').trim()
  .replace('<svg ', '<svg role="img" aria-label="Rebijoux" ');
const icon = (path) => `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
const REF = reference(RING);

const LANGS = [['fr', '', 'Français'], ['en', 'en/', 'English'], ['pt-BR', 'pt/', 'Português']];
// Em francês, a pontuação dupla leva espaço que não quebra
const french = (text) => text.replace(/ ([?!:;»])/g, '\u00a0$1').replace(/(\d) (g|ha|ct|m³|€)(?![\wà-ÿ])/g, '$1\u00a0$2');

const FILES = ['index.html', 'collection.html', 'passeport.html', 'lot.html', 'verifier.html', 'atelier.html'];
const menu = (l) => [l('Accueil', 'Home', 'Início'), l('Bijoux', 'Jewels', 'Joias'), l('Passeport', 'Passport', 'Passaporte'), l('Lot d’or', 'Gold lot', 'Lote de ouro'), l('Vérifier', 'Verify', 'Verificar'), l('Atelier', 'Studio', 'Ateliê')];

function header(file, { l, up, dir, name }) {
  return `
  <a class="skip" href="#conteudo">${l('Aller au contenu', 'Skip to content', 'Pular para o conteúdo')}</a>
  <p id="offline" role="status" hidden>${l('Vous êtes hors ligne. La vérification sur la blockchain a besoin d’internet.', 'You are offline. The blockchain check needs an internet connection.', 'Você está sem internet. A verificação na blockchain precisa de conexão.')}</p>
  <header class="site-header"><div class="wrap header-row">
    <a class="brand" href="index.html">${logo}</a>
    <nav id="menu" class="menu" aria-label="${l('Principal', 'Main', 'Principal')}">${menu(l).map((label, i) => `<a href="${FILES[i]}"${FILES[i] === name ? ' aria-current="page"' : ''}>${label}</a>`).join('')}</nav>
    <nav class="langs" aria-label="${l('Langue', 'Language', 'Idioma')}">${LANGS.map(([code, path, label]) => `<a href="${up}${path}${name}" lang="${code}" hreflang="${code}" aria-label="${label}"${path === dir ? ' aria-current="true"' : ''}>${code.slice(0, 2).toUpperCase()}</a>`).join('')}</nav>
    <button type="button" class="round" data-theme-toggle aria-label="${l('Changer de thème', 'Change theme', 'Trocar tema')}">${icon('<path d="M20 14.500A8.500 8.500 0 0 1 9.500 4a8.500 8.500 0 1 0 10.500 10.500z"/>')}</button>
    <button class="round menu-btn" type="button" aria-expanded="false" aria-controls="menu" aria-label="${l('Ouvrir le menu', 'Open menu', 'Abrir menu')}">${icon('<path d="M4 7h16M4 12h16M4 17h16"/>')}</button>
  </div></header>`;
}

const footer = (l, up) => `
  <footer class="site-footer"><div class="wrap footer-grid">
    <div>${logo}<p>${l('L’or déjà extrait suffit pour créer de nouveaux bijoux.', 'The gold already mined is enough to make new jewels.', 'O ouro que já foi extraído basta para criar novas joias.')}</p></div>
    <ul><li><a href="collection.html">${l('Les bijoux', 'The jewels', 'As joias')}</a></li><li><a href="verifier.html">${l('Vérifier un passeport', 'Verify a passport', 'Verificar um passaporte')}</a></li><li><a href="atelier.html">${l('Préparer un passeport', 'Prepare a passport', 'Preparar um passaporte')}</a></li><li><a href="lot.html">${l('Lot d’or n° 2', 'Gold lot no. 2', 'Lote de ouro nº 2')}</a></li></ul>
    <ul><li><a href="https://rebijoux.fr/">rebijoux.fr</a></li><li><a href="https://violettestehli.com/fr">violettestehli.com</a></li><li><a href="${up}../../index.html#portfolio">${l('Portfolio de Luiz Cabral', 'Luiz Cabral’s portfolio', 'Portfólio de Luiz Cabral')}</a></li></ul>
  </div><p class="wrap copyright">${l('Marques, photos et vidéos : Rebijoux et Violette Stehli. Site : Luiz Cabral, 2026.', 'Brands, photos and videos: Rebijoux and Violette Stehli. Website: Luiz Cabral, 2026.', 'Marcas, fotos e vídeos: Rebijoux e Violette Stehli. Site: Luiz Cabral, 2026.')}</p></footer>`;

const searchForm = (l, label) => `<form id="recherche" class="search" action="verifier.html" role="search">
          <label for="ref">${label}</label>
          <div class="search-row"><input id="ref" name="ref" required autocomplete="off" spellcheck="false" placeholder="${REF}" aria-describedby="erreur-ref aide-ref"><button class="btn">${l('Vérifier', 'Verify', 'Verificar')}</button></div>
          <span class="soft" id="aide-ref">${l('Code du certificat ou de la fiche, ou lien Etherscan.', 'Certificate or record code, or Etherscan link.', 'Código do certificado ou da ficha, ou link do Etherscan.')}</span>
          <span class="error" id="erreur-ref" role="alert"></span></form>`;

const lower = (text) => text[0].toLowerCase() + text.slice(1);
const tile = (p, l, img, heading = 'h3') => `<li class="jewel" data-kind="${p.kind}"><a href="#${p.ref}" data-open="${p.ref}"><img src="${img}${photo(p)}" alt="" width="${p.sizes[0][0]}" height="${p.sizes[0][1]}" loading="lazy"></a>
        <${heading}><a href="#${p.ref}" data-open="${p.ref}">${p.name}</a></${heading}><p class="soft">${[p.metal, p.stones].filter(Boolean).map((x, i) => (i ? lower(l(x.fr, x.en, x.pt)) : l(x.fr, x.en, x.pt))).join(', ')}</p></li>`;

/* Documentos públicos do registro, com o link do PDF no idioma da página */
const documentList = (l, up, lang) => `<ul class="docs">${[
    ['certificat-bague', l('Certificat de la bague', 'Ring certificate', 'Certificado do anel'), l('1 page', '1 page', '1 página')],
    ['certificat-lot-2', l('Certificat du lot n° 2', 'Lot no. 2 certificate', 'Certificado do lote nº 2'), l('1 page', '1 page', '1 página')],
    ['rapport-tracabilite', l('Rapport de traçabilité', 'Traceability report', 'Relatório de rastreabilidade'), l('2 pages', '2 pages', '2 páginas')]
  ].map(([id, title, size]) => `<li><div><b>${title}</b><span class="soft">PDF, ${size}</span></div><a class="btn ghost" href="${up}registre/${id}-${lang}.pdf" target="_blank" rel="noopener">${l('Ouvrir', 'Open', 'Abrir')}<span class="visually-hidden"> ${title}</span></a></li>`).join('')}</ul>`;

function home(l, n, img) {
  return `
    <section class="hero">
      <div class="hero-text"><h1>${l('Chaque bijou a un passé. Le nôtre se vérifie.', 'Every jewel has a past. Ours can be checked.', 'Toda joia tem um passado. O da nossa dá para conferir.')}</h1>
        <p class="lead">${l('Rebijoux recycle l’or de bijoux oubliés et enregistre chaque création sur la blockchain, du métal collecté à la bague terminée.', 'Rebijoux recycles gold from forgotten jewellery and registers each creation on the blockchain, from the collected metal to the finished ring.', 'A Rebijoux recicla o ouro de joias esquecidas e registra cada criação na blockchain, do metal coletado ao anel pronto.')}</p>
        ${searchForm(l, l('Vérifier un passeport', 'Verify a passport', 'Verificar um passaporte'))}</div>
      <div class="hero-photo"><img src="${img}bague-1.webp" alt="${l('Bague en or torsadé sertie d’une émeraude rectangulaire', 'Twisted gold ring set with a rectangular emerald', 'Anel de ouro torcido com uma esmeralda retangular')}" width="1100" height="1467" fetchpriority="high"></div>
    </section>
    <section class="block"><div class="wrap"><h2>${l('De trois bijoux oubliés à une bague', 'From three forgotten jewels to one ring', 'De três joias esquecidas a um anel')}</h2>
      <p class="lead">${l('Les trois premiers poids viennent des documents de la fonderie, le dernier de la fiche enregistrée.', 'The first three weights come from the foundry’s documents, the last one from the registered record.', 'Os três primeiros pesos vêm dos documentos da fundição, e o último, da ficha registrada.')}</p>
      <ol class="trail num"><li><b>${n(LOT.received)} g</b><span>${l('de bijoux collectés', 'of jewellery collected', 'de joias coletadas')}</span></li>
        <li><b>${n(LOT.recovered)} g</b><span>${l('d’or pur après la fonte', 'of pure gold after melting', 'de ouro puro depois da fundição')}</span></li>
        <li><b>${n(LOT.transferred)} g</b><span>${l('confiés à Violette Stehli', 'handed to Violette Stehli', 'entregues a Violette Stehli')}</span></li>
        <li><b>${n(LOT.ring)} g</b><span>${l('la bague terminée, en alliage 18 carats, pierre comprise', 'the finished ring, in 18 ct alloy, stone included', 'o anel pronto, em liga 18k, com a pedra')}</span></li></ol>
      <p style="margin-top:2rem"><a href="lot.html">${l('Suivre le lot d’or n° 2', 'Follow gold lot no. 2', 'Acompanhar o lote de ouro nº 2')}</a></p></div></section>
    <div class="links" aria-hidden="true"></div>
    <section class="block"><div class="wrap feature"><img src="${img}etape-5.webp" alt="${l('La bague terminée, portée à la main', 'The finished ring worn on a hand', 'O anel pronto, na mão')}" width="540" height="720" loading="lazy">
      <div><h2>${l('La bague émeraude de Violette Stehli', 'Violette Stehli’s emerald ring', 'O anel de esmeralda de Violette Stehli')}</h2>
        <p class="lead">${l('Une émeraude naturelle de 0,69 carat, une monture sculptée à la main dans la cire, puis coulée en or recyclé.', 'A natural 0.69 carat emerald in a setting carved by hand in wax, then cast in recycled gold.', 'Uma esmeralda natural de 0,69 quilate, em um aro esculpido à mão na cera e fundido em ouro reciclado.')}</p>
        <a class="btn" href="passeport.html">${l('Ouvrir son passeport', 'Open its passport', 'Abrir o passaporte')}</a></div></div></section>
    <section class="block"><div class="wrap"><h2>${l('De l’atelier de Violette Stehli', 'From Violette Stehli’s workshop', 'Do ateliê de Violette Stehli')}</h2>
      <ul class="jewels four">${[3, 1, 7, 12].map((i) => tile(PIECES.find((p) => p.number === i), l, img).replaceAll('href="#', 'href="collection.html#')).join('')}</ul>
      <p style="margin-top:2rem"><a class="btn ghost" href="collection.html">${l('Voir tous les bijoux', 'See all jewels', 'Ver todas as joias')}</a></p></div></section>
    <section class="block"><div class="wrap"><h2>${l('Ce que la blockchain prouve, et ce qu’elle ne prouve pas', 'What the blockchain proves, and what it does not', 'O que a blockchain prova e o que ela não prova')}</h2>
      <div class="truths"><div><h3>${l('Elle prouve', 'It proves', 'Ela prova')}</h3><ul><li>${l('que la fiche a été enregistrée à une date précise ;', 'that the record was registered on a precise date;', 'que a ficha foi registrada em uma data exata;')}</li><li>${l('que la photo n’a pas changé d’un seul octet depuis ;', 'that the photo has not changed by a single byte since;', 'que a foto não mudou nem um byte desde então;')}</li><li>${l('que le passeport de la bague vient de Rebijoux ;', 'that the ring’s passport comes from Rebijoux;', 'que o passaporte do anel é da Rebijoux;')}</li><li>${l('que les certificats existaient tels quels à leur date d’enregistrement.', 'that the certificates existed exactly as they are on their registration date.', 'que os certificados já existiam assim na data do registro.')}</li></ul></div>
        <div><h3>${l('Elle ne remplace pas', 'It does not replace', 'Ela não substitui')}</h3><ul><li>${l('l’expertise de la pierre et du métal ;', 'an appraisal of the stone and the metal;', 'a avaliação da pedra e do metal;')}</li><li>${l('les documents de la fonderie, qui établissent l’origine de l’or ;', 'the foundry documents, which establish where the gold came from;', 'os documentos da fundição, que mostram a origem do ouro;')}</li><li>${l('la comparaison entre le bijou et sa photo.', 'comparing the jewel with its photo.', 'a comparação entre a joia e a foto.')}</li></ul></div></div></div></section>`;
}

function collection(l, n, img) {
  return `
    <div class="wrap page-head"><h1>${l('Bijoux de Violette Stehli', 'Jewels by Violette Stehli', 'Joias de Violette Stehli')}</h1><p class="lead">${l('Faits à la main à Paris. La bague émeraude a son passeport sur Ethereum. Les autres pièces ont une fiche, inscrite dans le registre daté sur Bitcoin.', 'Handmade in Paris. The emerald ring has its passport on Ethereum. The other pieces have a record, listed in the register timestamped on Bitcoin.', 'Feitas à mão em Paris. O anel de esmeralda tem passaporte na Ethereum. As outras peças têm uma ficha, no registro datado no Bitcoin.')}</p>
      <div class="filters" role="group" aria-label="${l('Type de bijou', 'Type of jewel', 'Tipo de joia')}">${[['', l('Tous', 'All', 'Todas')], ...Object.entries(KINDS).map(([k, x]) => [k, l(x.fr, x.en, x.pt)])].map(([k, label], i) => `<button type="button" data-filter="${k}" aria-pressed="${!i}">${label}</button>`).join('')}</div></div>
    <section class="wrap" style="padding-bottom:clamp(3rem,7vw,6rem)"><ul class="jewels" id="bijoux"><li class="jewel" data-kind="ring"><a href="passeport.html"><img class="full" src="${img}bague-1.webp" alt="" width="1100" height="1467"></a>
        <h2><a href="passeport.html">${l('Bague émeraude', 'Emerald ring', 'Anel de esmeralda')}</a></h2><p class="soft">${l('Or recyclé 18 carats, émeraude. Passeport Ethereum.', '18 ct recycled gold, emerald. Ethereum passport.', 'Ouro reciclado 18k, esmeralda. Passaporte na Ethereum.')}</p></li>
      ${PIECES.map((p) => tile(p, l, img, 'h2')).join('\n      ')}</ul>
      <p class="soft" style="margin-top:2.5rem">${l('Seule la bague émeraude est faite avec l’or recyclé du lot n° 2. Les autres bijoux sont vendus par l’atelier, qui confirme la disponibilité, les pierres et le prix.', 'Only the emerald ring is made with recycled gold from lot no. 2. The other jewels are sold by the workshop, which confirms availability, stones and price.', 'Só o anel de esmeralda é feito com o ouro reciclado do lote nº 2. As outras joias são vendidas pelo ateliê, que confirma disponibilidade, pedras e preço.')}</p></section>
    <dialog id="fiche-bijou" class="jewel-dialog" aria-labelledby="bijou-nom"></dialog>`;
}

function passport(l, n, img, up, lang) {
  const photos = [['bague-1', l('La bague vue de dessus, émeraude au centre', 'The ring from above, emerald in the centre', 'O anel visto de cima, com a esmeralda no centro')], ['bague-2', l('La bague de côté, avec l’anneau torsadé', 'The ring from the side, showing the twisted band', 'O anel de lado, com o aro torcido')], ['portee', l('La bague portée, au soleil', 'The ring worn in sunlight', 'O anel na mão, ao sol')]];
  const steps = [l('L’émeraude, choisie en premier.', 'The emerald, chosen first.', 'A esmeralda, escolhida primeiro.'), l('La monture naît dans un bloc de cire.', 'The setting starts as a block of wax.', 'O aro nasce em um bloco de cera.'), l('La cire est creusée et torsadée.', 'The wax is hollowed and twisted.', 'A cera é cavada e torcida.'), l('Essai au doigt, pierre en place.', 'Trying it on, stone in place.', 'Prova no dedo, com a pedra.'), l('La bague coulée en or recyclé.', 'The ring, cast in recycled gold.', 'O anel fundido em ouro reciclado.')];
  return `
    <section class="wrap passport">
      <div class="gallery"><img id="photo" src="${img}bague-1.webp" alt="${photos[0][1]}" width="1100" height="1467" fetchpriority="high">
        <div class="thumbs">${photos.map(([f, alt], i) => `<button type="button" data-photo="${img}${f}.webp" data-alt="${alt}" aria-pressed="${i === 0}"><img src="${img}${f}.webp" alt="${alt}" width="84" height="84"></button>`).join('')}</div></div>
      <div class="sheet">
        <h1>${l('Bague solitaire, or recyclé et émeraude', 'Solitaire ring, recycled gold and emerald', 'Anel solitário, ouro reciclado e esmeralda')}</h1>
        <div class="maker"><img src="${img}violette-stehli.webp" alt="" width="420" height="668"><p>${l('Pièce sur mesure de', 'Bespoke piece by', 'Peça sob medida de')} <a href="https://violettestehli.com/fr">Violette Stehli</a><br><span class="soft">${l('Passeport', 'Passport', 'Passaporte')} ${REF}</span></p></div>
        <p>${l('La monture torsadée et texturée oppose la brillance de l’or à la profondeur de la pierre, une émeraude naturelle rectangulaire à pans coupés.', 'The twisted, textured setting plays the shine of the gold against the depth of the stone, a natural rectangular emerald with cut corners.', 'O aro torcido e texturizado contrasta o brilho do ouro com a profundidade da pedra, uma esmeralda natural retangular de cantos cortados.')}</p>
        <dl class="specs num"><div><dt>${l('Métal', 'Metal', 'Metal')}</dt><dd>${l('Or jaune 18 carats, 750‰', '18 ct yellow gold, 750‰', 'Ouro amarelo 18k, 750‰')}</dd></div><div><dt>${l('Pierre', 'Stone', 'Pedra')}</dt><dd>${l('Émeraude, 0,69 ct', 'Emerald, 0.69 ct', 'Esmeralda, 0,69 ct')}</dd></div>
          <div><dt>${l('Poids', 'Weight', 'Peso')}</dt><dd>${n(9.36, 3)} g</dd></div><div><dt>${l('Tour de doigt', 'Ring size (EU)', 'Aro (França)')}</dt><dd>47</dd></div>
          <div><dt>${l('Prix déclaré', 'Declared price', 'Preço declarado')}</dt><dd>${l('3 300 €', '€3,300', '€ 3.300')}</dd></div><div><dt>${l('Origine de l’or', 'Gold origin', 'Origem do ouro')}</dt><dd><a href="lot.html">${l('Lot n° 2', 'Lot no. 2', 'Lote nº 2')}</a></dd></div></dl>
        <div class="check-panel"><div><h2 style="font-size:1.6rem">${l('Vérification en direct', 'Live check', 'Verificação ao vivo')}</h2><p class="soft">${l('Votre navigateur lit le contrat sur Ethereum, récupère la fiche et recalcule l’empreinte de la photo.', 'Your browser reads the contract on Ethereum, fetches the record and recomputes the photo’s fingerprint.', 'Seu navegador lê o contrato na Ethereum, busca a ficha e recalcula a impressão digital da foto.')}</p></div>
          <button type="button" class="btn" id="verifier">${l('Vérifier maintenant', 'Check now', 'Verificar agora')}</button><div id="resultat" hidden></div></div>
        <div class="row"><a class="btn ghost" id="voir-certificat" href="${up}registre/certificat-bague-${lang}.pdf" target="_blank" rel="noopener">${l('Voir le certificat', 'View certificate', 'Ver o certificado')}</a><button type="button" class="btn ghost" id="partager">${l('Partager', 'Share', 'Compartilhar')}</button></div>
      </div></section>
    <section class="block"><div class="wrap"><h2>${l('De la pierre à la bague', 'From stone to ring', 'Da pedra ao anel')}</h2>
      <ol class="making" tabindex="0" aria-label="${l('Étapes de fabrication', 'Making steps', 'Etapas da criação')}">${steps.map((text, i) => `<li><img src="${img}etape-${i + 1}.webp" alt="" width="540" height="720" loading="lazy"><p>${text}</p></li>`).join('')}</ol>
      <div class="films"><figure><video controls muted playsinline preload="none" poster="${img}etape-3.webp" src="${img}creation.mp4"></video><figcaption>${l('Le processus créatif, 45 s, sans son', 'The creative process, 45 s, no sound', 'O processo criativo, 45 s, sem som')}</figcaption></figure>
        <figure><video controls muted playsinline preload="none" poster="${img}portee.webp" src="${img}portee.mp4"></video><figcaption>${l('La bague portée, 20 s, sans son', 'The ring worn, 20 s, no sound', 'O anel na mão, 20 s, sem som')}</figcaption></figure></div></div></section>
    <section class="block"><div class="wrap"><h2>${l('L’enregistrement', 'The registration', 'O registro')}</h2>
      <dl class="specs" style="margin-top:1.5rem"><div><dt>${l('Date', 'Date', 'Data')}</dt><dd>${l('15 mai 2025, 22 h 50 UTC', '15 May 2025, 22:50 UTC', '15 de maio de 2025, 22h50 UTC')}</dd></div><div><dt>${l('Réseau', 'Network', 'Rede')}</dt><dd>Ethereum, ERC-721</dd></div>
        <div><dt>${l('Contrat', 'Contract', 'Contrato')}</dt><dd class="hash"><a href="https://etherscan.io/address/${RING.contract}">${RING.contract}</a></dd></div><div><dt>${l('Transaction', 'Transaction', 'Transação')}</dt><dd class="hash"><a href="https://etherscan.io/tx/${RING.tx}">${RING.tx}</a></dd></div>
        <div><dt>${l('Fiche, sur Arweave', 'Record, on Arweave', 'Ficha, no Arweave')}</dt><dd class="hash"><a href="${RING.metadata}">${RING.metadata.slice(8)}</a></dd></div><div><dt>${l('Empreinte SHA-256 de la photo', 'SHA-256 fingerprint of the photo', 'Impressão digital SHA-256 da foto')}</dt><dd class="hash">${RING.photoHash}</dd></div></dl></div></section>
    <section class="block"><div class="wrap two"><section><h2>${l('Documents', 'Documents', 'Documentos')}</h2><p class="lead">${l('Sans donnée personnelle. L’empreinte de chaque PDF figure dans le registre.', 'No personal data. Each PDF’s fingerprint is in the register.', 'Sem dados pessoais. A impressão digital de cada PDF está no registro.')}</p></section>
      <section>${documentList(l, up, lang)}<div id="sceau" class="seal-status" role="status"></div></section></div></section>`;
}

function lot(l, n, img, up, lang) {
  const bars = [[LOT.received, 'var(--pink)', l('Bijoux reçus par la fonderie', 'Jewels received by the foundry', 'Joias recebidas pela fundição'), l('trois pièces', 'three pieces', 'três peças')], [LOT.recovered, 'var(--orange)', l('Or pur restitué', 'Pure gold returned', 'Ouro puro devolvido'), l(`titre mesuré : ${LOT.title}‰`, `measured fineness: ${LOT.title}‰`, `teor medido: ${LOT.title}‰`)], [LOT.transferred, '#d9a928', l('Or pur confié à l’atelier', 'Pure gold sent to the workshop', 'Ouro puro enviado ao ateliê'), 'Violette Stehli']];
  return `
    <div class="wrap page-head"><h1>${l('Lot d’or n° 2', 'Gold lot no. 2', 'Lote de ouro nº 2')}</h1><p class="lead">${l('Trois bijoux collectés en mars 2025, fondus puis devenus la matière première d’une seule bague.', 'Three jewels collected in March 2025, melted down and turned into the raw material for a single ring.', 'Três joias coletadas em março de 2025, fundidas e transformadas na matéria-prima de um único anel.')}</p></div>
    <section class="wrap" style="padding-bottom:clamp(3rem,7vw,6rem)"><h2>${l('Où est passé chaque gramme', 'Where every gram went', 'Para onde foi cada grama')}</h2>
      <ul class="balance num">${bars.map(([g, color, title, note]) => `<li><div><b>${title}</b><span>${note}</span></div><div class="bar"><i style="--w:${(g / LOT.received).toFixed(4)};--c:${color}"></i><b>${n(g)} g</b></div></li>`).join('')}</ul>
      <p class="soft" style="margin-top:1.2rem">${l('Les 3,90 g d’écart ne sont pas perdus : ce sont les autres métaux de l’alliage, comme le cuivre et l’argent, séparés de l’or.', 'The 3.90 g difference is not lost: it is the other metals in the alloy, such as copper and silver, separated from the gold.', 'Os 3,90 g de diferença não se perderam: são os outros metais da liga, como cobre e prata, separados do ouro.')}</p></section>
    <section class="block"><div class="wrap"><h2>${l('Les trois étapes', 'The three steps', 'As três etapas')}</h2>
      <div class="feature" style="align-items:start;margin-top:1.5rem"><img src="${img}bijoux-collectes.webp" alt="${l('Les trois bijoux en or collectés, posés sur une table en bois', 'The three collected gold jewels on a wooden table', 'As três joias de ouro coletadas, sobre uma mesa de madeira')}" width="900" height="900" loading="lazy" style="aspect-ratio:1">
      <ol class="steps" style="margin:0"><li><div><h3>${l('Collecte', 'Collection', 'Coleta')}</h3><p>${l('Les objets sont photographiés et pesés, et leur origine est déclarée par écrit.', 'The objects are photographed and weighed, and their origin is declared in writing.', 'As peças são fotografadas e pesadas, e a origem é declarada por escrito.')}</p><ul class="facts num"><li><b>3 g</b> ${l('bague, pierre rose', 'ring, pink stone', 'anel com pedra rosa')}</li><li><b>5 g</b> ${l('bague', 'ring', 'anel')}</li><li><b>5 g</b> ${l('bracelet', 'bracelet', 'pulseira')}</li></ul></div></li>
        <li><div><h3>${l('Analyse et fonte', 'Analysis and melting', 'Análise e fundição')}</h3><p>${l('La fonderie partenaire mesure la part d’or réelle, puis sépare l’or des autres métaux.', 'The partner foundry measures the actual share of gold, then separates it from the other metals.', 'A fundição parceira mede quanto ouro há de fato e o separa dos outros metais.')}</p><ul class="facts num"><li>${l('10 mars 2025', '10 March 2025', '10 de março de 2025')}</li><li>${l('lot de fonderie', 'foundry lot', 'lote da fundição')} <b>491504</b></li></ul></div></li>
        <li><div><h3>${l('Réemploi', 'Reuse', 'Reuso')}</h3><p>${l('L’or pur est transféré au compte de la créatrice, qui en fait une nouvelle pièce.', 'The pure gold is transferred to the maker’s account and becomes a new piece.', 'O ouro puro é transferido para a conta da joalheira, que cria uma nova peça.')}</p><ul class="facts num"><li>${l('11 mars 2025', '11 March 2025', '11 de março de 2025')}</li><li><a href="passeport.html">${l('Voir la bague', 'See the ring', 'Ver o anel')}</a></li></ul></div></li></ol></div>
</div></section>
    <section class="block"><div class="wrap two"><section><h2>${l('Documents publics', 'Public documents', 'Documentos públicos')}</h2>${documentList(l, up, lang)}</section>
      <section><h2>${l('Documents privés', 'Private documents', 'Documentos privados')}</h2><p>${l('Ils contiennent des noms, des adresses ou des coordonnées bancaires, et restent donc chez Rebijoux. Le registre ne garde que leur empreinte : un contrôleur qui reçoit l’original peut vérifier qu’il n’a pas changé.', 'They contain names, addresses or bank details, so they stay with Rebijoux. The register only keeps their fingerprint: an auditor who receives the original can check that it has not changed.', 'Eles têm nomes, endereços ou dados bancários, por isso ficam com a Rebijoux. O registro guarda só a impressão digital: um auditor que receba o original consegue conferir se ele mudou.')}</p>
        <ul class="private">${PRIVATE.map(([, t, hash]) => `<li>${l(...t)}<span class="hash">${hash.slice(0, 12)}…${hash.slice(-6)}</span></li>`).join('')}</ul></section></div></section>
    <section class="block"><div class="wrap"><h2>${l('Et dans vos tiroirs ?', 'And in your drawers?', 'E nas suas gavetas?')}</h2><p class="lead">${l('Calculez l’or pur contenu dans vos bijoux. Le titre correspond au poinçon gravé.', 'Work out how much pure gold your jewellery contains. The fineness is the number in the hallmark.', 'Calcule o ouro puro que há nas suas joias. O teor é o número gravado na peça.')}</p>
      <form id="calcul" class="calc"><div class="field"><label for="poids">${l('Poids en grammes', 'Weight in grams', 'Peso em gramas')}</label><input id="poids" name="poids" inputmode="decimal" value="10" aria-describedby="or-note"></div>
        <div class="field"><label for="titre">${l('Titre', 'Fineness', 'Teor')}</label><select id="titre" name="titre">${TITLES.map((t) => `<option value="${t}"${t === 750 ? ' selected' : ''}>${t}‰ (${Math.round(t * 24 / 1000)} ${l('carats', 'ct', 'k')})</option>`).join('')}</select></div>
        <p aria-live="polite"><output id="or-fin" class="num" for="poids titre">${n(7.5)} g</output><span id="or-note" class="soft">${l('d’or pur, avant les pertes de la fonte', 'of pure gold, before melting losses', 'de ouro puro, antes das perdas da fundição')}</span></p></form></div></section>
    <section class="block"><div class="wrap"><h2>${l('Ce que coûte le même or, extrait en Amazonie', 'What the same gold costs when mined in the Amazon', 'Quanto custa o mesmo ouro extraído na Amazônia')}</h2><p class="lead">${l('Estimation pour 9 g d’or alluvial, extrait au mercure sans récupération.', 'Estimate for 9 g of alluvial gold, mined with mercury and no recovery equipment.', 'Estimativa para 9 g de ouro de aluvião, extraído com mercúrio e sem equipamento de recuperação.')}</p>
      <div class="impact num"><div><b>${l('0,06 ha', '0.06 ha', '0,06 ha')}</b>${l('de forêt détruite, effets indirects compris', 'of forest destroyed, including indirect effects', 'de floresta destruída, com os efeitos indiretos')}</div><div><b>${l('130 m³', '130 m³', '130 m³')}</b>${l('de terre déplacée vers les rivières', 'of soil washed into rivers', 'de terra levada para os rios')}</div><div><b>${l('0,33 g', '0.33 g', '0,33 g')}</b>${l('de mercure toxique dans la chaîne alimentaire', 'of toxic mercury entering the food chain', 'de mercúrio tóxico na cadeia alimentar')}</div></div>
      <p class="soft">${l('Source : calculateur d’impact minier de', 'Source: mining impact calculator by', 'Fonte: calculadora de impacto do garimpo da')} <a href="https://miningcalculator.conservation-strategy.org/">Conservation Strategy Fund</a>, ${l('calcul du 15 mai 2025', 'calculated on 15 May 2025', 'cálculo de 15 de maio de 2025')}.</p></div></section>`;
}

function verify(l, n, img, up, lang) {
  return `
    <div class="wrap page-head"><h1>${l('Vérifier un passeport', 'Verify a passport', 'Verificar um passaporte')}</h1><p class="lead">${l('Tout se passe dans votre navigateur : pas de compte, pas de portefeuille crypto, rien à payer.', 'Everything happens in your browser: no account, no crypto wallet, nothing to pay.', 'Tudo acontece no seu navegador: sem conta, sem carteira de criptomoedas, sem pagar nada.')}</p></div>
    <div class="wrap two" style="padding-bottom:clamp(3rem,7vw,6rem)">
      <section class="check-panel" aria-labelledby="t-ref"><h2 id="t-ref">${l('Avec la référence', 'With the reference', 'Pela referência')}</h2><div>${searchForm(l, l('Référence du passeport', 'Passport reference', 'Referência do passaporte'))}</div><div id="resultat" hidden></div></section>
      <section class="check-panel" aria-labelledby="t-fichier"><h2 id="t-fichier">${l('Avec un fichier', 'With a file', 'Por um arquivo')}</h2><p>${l('Une photo, un certificat ou une fiche : comparez son empreinte avec le registre. Le fichier ne quitte pas votre appareil. Vous avez une preuve .ots ? Choisissez-la avec son fichier.', 'A photo, a certificate or a record: compare its fingerprint with the register. The file never leaves your device. Do you have an .ots proof? Choose it together with its file.', 'Uma foto, um certificado ou uma ficha: compare a impressão digital com o registro. O arquivo não sai do seu aparelho. Tem uma prova .ots? Escolha junto com o arquivo dela.')}</p>
        <div><label class="drop" id="depot"><b>${l('Choisir un fichier', 'Choose a file', 'Escolher um arquivo')}</b><span class="soft">${l('ou le déposer ici', 'or drop it here', 'ou soltar aqui')}</span><input type="file" id="fichier" multiple></label></div>
        <div id="resultat-fichier" role="status" aria-live="polite" hidden></div>
        <p class="soft">${l('Pour essayer, téléchargez', 'To try it, download', 'Para testar, baixe')} <a href="https://arweave.net/aqYDWtf8ZzTOnPDJYPRY29H2B5D_AnKe_GNtY9ffmBk" target="_blank" rel="noopener">${l('la photo enregistrée de la bague', 'the ring’s registered photo', 'a foto registrada do anel')}</a> (PNG, ${n2(l)}) ${l('ou', 'or', 'ou')} <a href="${up}registre/certificat-bague-${lang}.pdf" download>${l('le certificat', 'the certificate', 'o certificado')}</a>.</p></section></div>
    <section class="block"><div class="wrap"><h2>${l('Les contrôles du passeport', 'How the passport is checked', 'Como o passaporte é conferido')}</h2>
      <ol class="steps"><li><div><h3>${l('Le passeport existe-t-il ?', 'Does the passport exist?', 'O passaporte existe?')}</h3><p>${l('Le navigateur interroge quatre serveurs publics d’Ethereum en même temps. La réponse ne compte que si deux d’entre eux disent la même chose.', 'The browser asks four public Ethereum servers at the same time. An answer only counts if two of them agree.', 'O navegador pergunta a quatro servidores públicos da Ethereum ao mesmo tempo. A resposta só vale se dois deles concordarem.')}</p></div></li>
        <li><div><h3>${l('Vient-il de Rebijoux ?', 'Is it from Rebijoux?', 'É da Rebijoux?')}</h3><p>${l('N’importe qui peut créer un jeton au nom de Rebijoux. Le site compare donc le contrat avec sa liste, puis lit dans la transaction d’origine quel portefeuille a créé la pièce, et quand.', 'Anyone can create a token using the Rebijoux name. So the site compares the contract with its own list, then reads the original transaction to see which wallet created the piece, and when.', 'Qualquer pessoa pode criar um token com o nome Rebijoux. Por isso o site compara o contrato com a própria lista e lê na transação original qual carteira criou a peça, e quando.')}</p></div></li>
        <li><div><h3>${l('La fiche est-elle conforme ?', 'Is the record consistent?', 'A ficha confere?')}</h3><p>${l('Le métal, la pierre, le poids et le prix enregistrés doivent être ceux affichés.', 'The registered metal, stone, weight and price must match the ones shown.', 'O metal, a pedra, o peso e o preço gravados precisam ser os exibidos.')}</p></div></li>
        <li><div><h3>${l('La photo est-elle intacte ?', 'Is the photo intact?', 'A foto está intacta?')}</h3><p>${l('Son empreinte SHA-256 est recalculée. Un seul pixel modifié donne une empreinte totalement différente.', 'Its SHA-256 fingerprint is computed again. Changing a single pixel gives a completely different one.', 'A impressão digital SHA-256 é recalculada. Um único pixel alterado dá um resultado totalmente diferente.')}</p></div></li></ol></div></section>
    <section class="block"><div class="wrap two"><section><h2>${l('Le registre sur Bitcoin', 'The register on Bitcoin', 'O registro no Bitcoin')}</h2><p>${l('Les certificats, le rapport et les fiches des bijoux tiennent dans un seul fichier d’empreintes. Son empreinte est inscrite dans un bloc Bitcoin avec le protocole ouvert OpenTimestamps : changer une virgule dans un document suffit à rompre la preuve.', 'The certificates, the report and the jewel records fit in a single file of fingerprints. That file’s own fingerprint is written into a Bitcoin block with the open OpenTimestamps protocol: changing one comma in a document is enough to break the proof.', 'Os certificados, o relatório e as fichas das joias cabem em um único arquivo de impressões digitais. A impressão digital desse arquivo vai para um bloco do Bitcoin pelo protocolo aberto OpenTimestamps: mudar uma vírgula em um documento já quebra a prova.')}</p></section>
      <section><div id="sceau" class="seal-status" role="status"></div><p class="row"><a href="${up}registre/registre.json" download>${l('Télécharger le registre', 'Download the register', 'Baixar o registro')}</a><a href="${up}registre/registre.json.ots" download>${l('Télécharger la preuve', 'Download the proof', 'Baixar a prova')}</a></p></section></div></section>`;
}
const n2 = (l) => l('2,4 Mo', '2.4 MB', '2,4 MB');

function studio(l, n, img) {
  const field = (name, label, extra = '', type = '') => `<div class="field${type}"><label for="${name}">${label}</label><input id="${name}" name="${name}" aria-describedby="e-${name}" ${extra}><span class="error" id="e-${name}" data-error="${name}" role="alert"></span></div>`;
  return `
    <div class="wrap page-head"><h1>${l('Préparer un passeport', 'Prepare a passport', 'Preparar um passaporte')}</h1><p class="lead">${l('Pour les créateurs. Remplissez la fiche, ajoutez la photo et datez le tout sur Bitcoin, sans portefeuille et sans frais.', 'For makers. Fill in the record, add the photo and timestamp it all on Bitcoin, with no wallet and no fee.', 'Para quem cria joias. Preencha a ficha, adicione a foto e registre a data no Bitcoin, sem carteira e sem taxa.')}</p></div>
    <div class="wrap studio"><form id="fiche" novalidate>
        <div class="full"><label class="drop"><b>${l('Photo du bijou', 'Photo of the jewel', 'Foto da joia')}</b><span class="soft">${l('JPG, PNG ou WebP, 40 Mo au maximum', 'JPG, PNG or WebP, up to 40 MB', 'JPG, PNG ou WebP, até 40 MB')}</span><input type="file" id="photo" name="photo" accept="image/jpeg,image/png,image/webp" aria-describedby="e-photo"></label><span class="error" id="e-photo" data-error="photo" role="alert"></span></div>
        ${field('name', l('Nom du bijou', 'Name of the jewel', 'Nome da joia'), 'maxlength="140"', ' full')}
        ${field('creator', l('Créateur ou créatrice', 'Maker', 'Quem criou'), 'maxlength="80"')}
        ${field('metal', l('Métal', 'Metal', 'Metal'), `maxlength="60" placeholder="${l('Or jaune recyclé', 'Recycled yellow gold', 'Ouro amarelo reciclado')}"`)}
        <div class="field"><label for="title">${l('Titre', 'Fineness', 'Teor')}</label><select id="title" name="title">${TITLES.map((t) => `<option value="${t}"${t === 750 ? ' selected' : ''}>${t}‰</option>`).join('')}</select></div>
        ${field('weight', l('Poids en grammes', 'Weight in grams', 'Peso em gramas'), 'inputmode="decimal"')}
        ${field('stones', l('Pierres (facultatif)', 'Stones (optional)', 'Pedras (opcional)'), 'maxlength="120"')}
        ${field('size', l('Taille (facultatif)', 'Size (optional)', 'Tamanho (opcional)'), 'maxlength="60"')}
        ${field('price', l('Prix en euros (facultatif)', 'Price in euros (optional)', 'Preço em euros (opcional)'), 'inputmode="decimal"')}
        <div class="field full"><label for="description">${l('Description (facultatif)', 'Description (optional)', 'Descrição (opcional)')}</label><textarea id="description" name="description" maxlength="1200" aria-describedby="e-description"></textarea><span class="error" id="e-description" data-error="description" role="alert"></span></div>
        <div class="row"><button type="button" class="btn" id="sceller">${l('Dater sur Bitcoin', 'Timestamp on Bitcoin', 'Registrar no Bitcoin')}</button><button class="btn ghost">${l('Enregistrer le brouillon', 'Save draft', 'Salvar rascunho')}</button><button type="button" class="btn ghost" id="telecharger">${l('Télécharger la fiche', 'Download record', 'Baixar a ficha')}</button><button type="button" class="btn ghost" id="apercu-certificat">${l('Aperçu du certificat', 'Preview certificate', 'Ver o certificado')}</button><button type="button" class="btn ghost" id="nouveau">${l('Nouvelle fiche', 'New record', 'Nova ficha')}</button></div>
        <p class="soft full">${l('Les brouillons et les photos restent dans ce navigateur. Pour la datation, seule une empreinte brouillée est envoyée à des serveurs OpenTimestamps. N’indiquez ni nom de client, ni adresse. Cette datation ne crée pas de jeton Ethereum : seul le portefeuille de Rebijoux peut le faire.', 'Drafts and photos stay in this browser. To timestamp, only a scrambled fingerprint is sent to OpenTimestamps servers. Do not enter client names or addresses. This does not create an Ethereum token: only the Rebijoux wallet can do that.', 'Rascunhos e fotos ficam neste navegador. Para registrar a data, só uma impressão digital embaralhada vai para servidores do OpenTimestamps. Não informe nome nem endereço de cliente. Isso não cria um token na Ethereum: só a carteira da Rebijoux pode fazer isso.')}</p></form>
      <aside class="card" aria-label="${l('Aperçu', 'Preview', 'Prévia')}"><div class="card-photo" id="apercu-photo"></div><div class="card-body"><h2 id="apercu-nom"></h2><p id="apercu-par" class="soft"></p><p id="apercu-detail"></p><p class="hash" id="apercu-hash"></p></div></aside></div>
    <section class="block" id="brouillons" hidden><div class="wrap"><h2>${l('Vos brouillons', 'Your drafts', 'Seus rascunhos')}</h2><ul class="drafts" id="liste"></ul></div></section>
    <dialog id="certificat" class="certificate" aria-label="${l('Certificat', 'Certificate', 'Certificado')}"></dialog>`;
}

const PAGES = [
  ['index.html', home, (l) => [l('Rebijoux : des bijoux en or recyclé, vérifiables', 'Rebijoux: recycled gold jewellery you can verify', 'Rebijoux: joias de ouro reciclado que dá para conferir'), l('Or recyclé, bijoux de créateurs et passeports enregistrés sur la blockchain.', 'Recycled gold, designer jewellery and passports registered on the blockchain.', 'Ouro reciclado, joias autorais e passaportes registrados na blockchain.')]],
  ['collection.html', collection, (l) => [l('Bijoux de Violette Stehli, Rebijoux', 'Jewels by Violette Stehli, Rebijoux', 'Joias de Violette Stehli, Rebijoux'), l('Treize bijoux faits main à Paris, avec leur fiche vérifiable.', 'Thirteen jewels handmade in Paris, each with a verifiable record.', 'Treze joias feitas à mão em Paris, com ficha que dá para conferir.')]],
  ['passeport.html', passport, (l) => [l('Passeport de la bague émeraude, Rebijoux', 'Emerald ring passport, Rebijoux', 'Passaporte do anel de esmeralda, Rebijoux'), l('Origine de l’or, fabrication et vérification en direct sur Ethereum.', 'Gold origin, making and live check on Ethereum.', 'Origem do ouro, criação e verificação ao vivo na Ethereum.')]],
  ['lot.html', lot, (l) => [l('Lot d’or n° 2, Rebijoux', 'Gold lot no. 2, Rebijoux', 'Lote de ouro nº 2, Rebijoux'), l('Le parcours de 13 g de bijoux recyclés, gramme par gramme.', 'The journey of 13 g of recycled jewellery, gram by gram.', 'O caminho de 13 g de joias recicladas, grama por grama.')]],
  ['verifier.html', verify, (l) => [l('Vérifier un passeport, Rebijoux', 'Verify a passport, Rebijoux', 'Verificar um passaporte, Rebijoux'), l('Contrôlez un passeport ou une photo, sans compte ni portefeuille crypto.', 'Check a passport or a photo, with no account or crypto wallet.', 'Confira um passaporte ou uma foto, sem conta nem carteira de criptomoedas.')]],
  ['atelier.html', studio, (l) => [l('Préparer un passeport, Rebijoux', 'Prepare a passport, Rebijoux', 'Preparar um passaporte, Rebijoux'), l('Créez la fiche d’un bijou et son empreinte, prêtes pour la blockchain.', 'Create a jewel’s record and fingerprint, ready for the blockchain.', 'Crie a ficha de uma joia e a impressão digital dela, prontas para a blockchain.')]]
];

const pages = LANGS.flatMap(([lang, dir], i) => {
  const l = (...texts) => (i === 0 ? french(texts[0]) : texts[i]);
  // O build roda em qualquer sistema, então o número é formatado sem depender do idioma da máquina
  const n = (value, digits = 2) => (i === 1 ? value.toFixed(digits) : value.toFixed(digits).replace('.', ','));
  const up = dir && '../';
  return PAGES.map(([name, body, meta]) => {
    const [title, description] = meta(l);
    return {
      file: dir + name, name, dir, lang, up, l, title, description, script: name.replace('.html', ''),
      body: body(l, n, `${up}images/`, up, lang.slice(0, 2)), footer: footer(l, up),
      head: `${LANGS.map(([code, path]) => `  <link rel="alternate" hreflang="${code}" href="${SITE}${path}${name}">\n`).join('')}`
    };
  });
});

export default {
  dir: 'rebijoux', name: 'Rebijoux', lang: 'fr', color: '#14110f', icon: 'images/icone.svg',
  cover: 'https://timtou15.github.io/Timtim-Portfolio/images/portfolio/rebijoux.jpg',
  icons: [{ src: 'images/icone.svg', sizes: 'any', type: 'image/svg+xml' }],
  fonts: 'https://fonts.googleapis.com/css2?family=Crimson+Pro:wght@400;500;600;700&display=swap',
  header, pages
};
