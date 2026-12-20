/* Certificados e relatório da Rebijoux, um HTML por documento, que registre.mjs transforma em PDF.
   Regra: nenhum nome de cliente, endereço, data de nascimento, documento ou dado bancário entra aqui. */
import { readFileSync } from 'node:fs';
import { ISSUER, LOT, RING } from '../rebijoux/js/core.js';
import { qrSvg } from './qr.mjs';

export const SITE = 'https://timtou15.github.io/Timtim-Portfolio/projetos/rebijoux/';
export const LANGS = ['fr', 'en', 'pt'];
const logo = readFileSync(new URL('../rebijoux/images/logo.svg', import.meta.url), 'utf8').trim();
// JPEG, porque o Chrome guarda WebP sem compressão dentro do PDF
const shot = (name) => `data:image/jpeg;base64,${readFileSync(new URL(`./rebijoux-${name}.jpg`, import.meta.url)).toString('base64')}`;

/* Documentos guardados só pela Rebijoux. A impressão digital prova que existem e não mudaram, sem revelar o conteúdo. */
export const PRIVATE = [
  ['reception', ['Bon de réception de la fonderie', 'Foundry intake slip', 'Recibo de entrada da fundição'], 'a4ee249e6e205b2afe38b4ec00e9fa2c43f6f47d573ce6cf16af9c99e4c02af5'],
  ['rachat', ['Facture de rachat des bijoux', 'Invoice for the jewels bought', 'Fatura de compra das joias'], '3fdfd48e3e2197b1d292f2989c8caff3e233c22f0cd80f0e1806ad14256857dc'],
  ['traitement', ['Frais de traitement de la fonderie', 'Foundry processing fees', 'Custos de processamento da fundição'], 'da9c61e78c780af39164018b2eed5e243a887c5ebe218ead9dbfc1296b22197d'],
  ['virement', ['Avis de transfert de l’or pur', 'Pure gold transfer notice', 'Aviso de transferência do ouro puro'], '6306272986ecc24f37cbee0ffbde57c9e02761cfa3cab031f51c179b96281598'],
  ['vente-or', ['Facture de l’or fourni à l’atelier', 'Invoice for the gold supplied to the workshop', 'Fatura do ouro fornecido ao ateliê'], '8a2f0bbf72ea75d77425e72c3e7241902cb7af6d7a25dfb637cddb3857c47cb0'],
  ['facture-bague', ['Facture de la bague', 'Invoice for the ring', 'Fatura do anel'], 'ea7f117423f893231db0c68ac2e39b247eeacbd8c873cac55395abebb5e86b4c']
];

const CSS = `@page{size:A4;margin:0}*{box-sizing:border-box;margin:0}body{font:12pt/1.45 'Crimson Pro',Georgia,serif;color:#1b1714;background:#fff;-webkit-print-color-adjust:exact}
.page{width:210mm;height:297mm;padding:13mm;break-after:page;overflow:hidden}.page:last-child{break-after:auto}.frame{height:100%;border:.6mm solid #b98a1e;padding:9mm 12mm 7mm;display:flex;flex-direction:column;gap:5mm}
header{display:flex;justify-content:space-between;align-items:center}header svg{width:36mm;color:#1b1714}header span{color:#5f574f;text-align:right}
h1{font-weight:400;font-size:27pt;line-height:1.1;letter-spacing:-.01em}h2{font-weight:600;font-size:12.5pt;margin-bottom:1mm}.sub{font-size:13.5pt;color:#5f574f;margin-top:1.5mm}
dl{display:grid;grid-template-columns:1fr 1fr;border-top:.25mm solid #d9d2c5}dl div{border-bottom:.25mm solid #d9d2c5;padding:1.8mm 4mm 1.8mm 0}dt{color:#5f574f;font-size:10.5pt}dd{margin:0;font-size:12.5pt}
.hash{font:7.2pt/1.5 Consolas,monospace;overflow-wrap:anywhere}.top{display:grid;grid-template-columns:62mm 1fr;gap:8mm;align-items:center}.top img{width:100%;height:82mm;object-fit:cover;display:block}
.proof{display:grid;grid-template-columns:1fr 31mm;gap:8mm;align-items:start}.proof svg{width:31mm;height:31mm;display:block}.proof figcaption{font-size:9.5pt;color:#5f574f;text-align:center;margin-top:1mm}
footer{margin-top:auto;color:#5f574f;font-size:9.5pt;line-height:1.35;border-top:.25mm solid #d9d2c5;padding-top:2.5mm}table{width:100%;border-collapse:collapse}td{border-bottom:.25mm solid #d9d2c5;padding:1.6mm 0;vertical-align:top}td+td{padding-left:5mm}
.flow{display:grid;grid-template-columns:repeat(4,1fr);gap:4mm;list-style:none;padding:0}.flow li{border-top:1.2mm solid #b98a1e;padding-top:1.5mm;line-height:1.25}.flow b{display:block;font-size:19pt;font-weight:400}`;

const weight = (i, g, digits = 2) => `${i === 1 ? g.toFixed(digits) : g.toFixed(digits).replace('.', ',')} g`;

export function documents(lang) {
  const i = LANGS.indexOf(lang);
  const l = (...texts) => texts[i];
  const up = `${SITE}${lang === 'fr' ? '' : `${lang}/`}`;
  const edition = l('Édition 2, décembre 2026', 'Edition 2, December 2026', 'Edição 2, dezembro de 2026');
  const page = (body, note) => `<section class="page"><div class="frame"><header>${logo}<span>${edition}</span></header>${body}<footer>${note}</footer></div></section>`;
  const html = (title, pages) => `<!DOCTYPE html><html lang="${lang}"><head><meta charset="utf-8"><title>${title}</title><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Crimson+Pro:wght@400;600&display=block"><style>${CSS}</style></head><body>${pages}</body></html>`;
  const list = (rows) => `<dl>${rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`;
  const code = (url, text) => `<figure>${qrSvg(url, text)}<figcaption>${text}</figcaption></figure>`;
  const scan = l('Scannez pour vérifier', 'Scan to verify', 'Leia para verificar');
  const when = l('15 mai 2025, 22 h 50 UTC', '15 May 2025, 22:50 UTC', '15 de maio de 2025, 22h50 UTC');
  const bitcoin = l('L’empreinte de ce PDF figure dans le registre de Rebijoux, daté sur Bitcoin. Pour contrôler le fichier, déposez-le sur la page Vérifier.', 'This PDF’s fingerprint is listed in the Rebijoux register, timestamped on Bitcoin. To check the file, drop it on the Verify page.', 'A impressão digital deste PDF está no registro da Rebijoux, datado no Bitcoin. Para conferir o arquivo, solte-o na página Verificar.');
  const privacy = l('Ce document ne contient aucune donnée personnelle.', 'This document contains no personal data.', 'Este documento não contém dados pessoais.');
  const limits = l('Il ne remplace pas l’expertise du bijou.', 'It does not replace an appraisal of the jewel.', 'Ele não substitui a avaliação da joia.');

  const ringTitle = l('Certificat de la bague émeraude', 'Emerald ring certificate', 'Certificado do anel de esmeralda');
  const ring = page(`
    <div class="top"><img src="${shot('bague-1')}" alt=""><div><h1>${l('Bague solitaire, or recyclé et émeraude', 'Solitaire ring, recycled gold and emerald', 'Anel solitário, ouro reciclado e esmeralda')}</h1><p class="sub">${l('Créée par', 'Made by', 'Criado por')} Violette Stehli</p><p class="sub">${l('Passeport', 'Passport', 'Passaporte')} RBJ-2-1</p></div></div>
    ${list([[l('Métal', 'Metal', 'Metal'), l('Or jaune 18 carats (750‰), recyclé', '18 ct yellow gold (750‰), recycled', 'Ouro amarelo 18k (750‰), reciclado')], [l('Pierre', 'Stone', 'Pedra'), l('Émeraude naturelle, 0,69 ct', 'Natural emerald, 0.69 ct', 'Esmeralda natural, 0,69 ct')], [l('Poids', 'Weight', 'Peso'), weight(i, LOT.ring, 3)], [l('Tour de doigt', 'Ring size (EU)', 'Aro (França)'), '47'], [l('Origine de l’or', 'Gold origin', 'Origem do ouro'), l('Lot n° 2, mars 2025', 'Lot no. 2, March 2025', 'Lote nº 2, março de 2025')], [l('Enregistrement', 'Registered', 'Registro'), when]])}
    <div class="proof"><div><h2>${l('Empreinte SHA-256 de la photo', 'SHA-256 fingerprint of the photo', 'Impressão digital SHA-256 da foto')}</h2><p class="hash">${RING.photoHash}</p><h2 style="margin-top:3mm">Ethereum, ERC-721, ${l('bloc', 'block', 'bloco')} ${RING.block}</h2><p class="hash">${l('Contrat', 'Contract', 'Contrato')} ${RING.contract}<br>${l('Transaction', 'Transaction', 'Transação')} ${RING.tx}<br>${l('Émetteur', 'Issuer', 'Emissor')} ${ISSUER}</p></div>${code(`${up}verifier.html?ref=RBJ-2-1`, scan)}</div>
    <p>${l('L’enregistrement prouve que la fiche et la photo n’ont pas changé depuis cette date.', 'The registration proves that the record and the photo have not changed since that date.', 'O registro prova que a ficha e a foto não mudaram desde essa data.')} ${limits}</p>`, `${bitcoin} ${privacy}`);

  const lotTitle = l('Certificat du lot d’or n° 2', 'Gold lot no. 2 certificate', 'Certificado do lote de ouro nº 2');
  const flow = `<ol class="flow"><li><b>${weight(i, LOT.received)}</b>${l('de bijoux reçus', 'of jewels received', 'de joias recebidas')}</li><li><b>${LOT.title}‰</b>${l('titre mesuré', 'measured fineness', 'teor medido')}</li><li><b>${weight(i, LOT.recovered)}</b>${l('d’or pur restitués', 'of pure gold returned', 'de ouro puro devolvidos')}</li><li><b>${weight(i, LOT.transferred)}</b>${l('transférés à l’atelier', 'sent to the workshop', 'enviados ao ateliê')}</li></ol>`;
  const lot = page(`
    <div class="top"><img src="${shot('bijoux-collectes')}" alt=""><div><h1>${l('Lot d’or recyclé n° 2', 'Recycled gold lot no. 2', 'Lote de ouro reciclado nº 2')}</h1><p class="sub">${l('Trois bijoux collectés, affinés en mars 2025', 'Three jewels collected, refined in March 2025', 'Três joias coletadas, refinadas em março de 2025')}</p></div></div>
    ${flow}
    ${list([[l('Objets', 'Objects', 'Peças'), l('Deux bagues (3 g et 5 g) et un bracelet (5 g)', 'Two rings (3 g and 5 g) and a bracelet (5 g)', 'Dois anéis (3 g e 5 g) e uma pulseira (5 g)')], [l('Lot de fonderie', 'Foundry lot', 'Lote da fundição'), '491504'], [l('Réception', 'Received', 'Recebimento'), l('10 mars 2025', '10 March 2025', '10 de março de 2025')], [l('Transfert à l’atelier', 'Sent to the workshop', 'Envio ao ateliê'), l('11 mars 2025', '11 March 2025', '11 de março de 2025')], [l('Destination', 'Destination', 'Destino'), l('Atelier Violette Stehli, Paris', 'Violette Stehli workshop, Paris', 'Ateliê Violette Stehli, Paris')], [l('Pièce créée', 'Piece made', 'Peça criada'), l('Bague émeraude, RBJ-2-1', 'Emerald ring, RBJ-2-1', 'Anel de esmeralda, RBJ-2-1')]])}
    <div class="proof"><p>${l('Les 3,90 g d’écart sont les autres métaux de l’alliage, séparés à la fonte. L’identité des personnes qui ont cédé les bijoux et les factures restent chez Rebijoux. Leurs empreintes figurent au registre, ce qui permet de les contrôler sans les publier.', 'The 3.90 g difference is the other metals in the alloy, separated during melting. The identity of the people who gave up the jewels and the invoices stay with Rebijoux. Their fingerprints are in the register, so they can be checked without being published.', 'Os 3,90 g de diferença são os outros metais da liga, separados na fundição. A identidade de quem cedeu as joias e as faturas ficam com a Rebijoux. As impressões digitais delas estão no registro, o que permite conferi-las sem publicá-las.')}</p>${code(`${up}lot.html`, l('Voir le lot', 'See the lot', 'Ver o lote'))}</div>`, `${bitcoin} ${privacy}`);

  const reportTitle = l('Rapport de traçabilité', 'Traceability report', 'Relatório de rastreabilidade');
  const report = page(`
    <div><h1>${reportTitle}</h1><p class="sub">${l('Bague émeraude RBJ-2-1, or recyclé du lot n° 2', 'Emerald ring RBJ-2-1, recycled gold from lot no. 2', 'Anel de esmeralda RBJ-2-1, ouro reciclado do lote nº 2')}</p></div>
    ${flow}
    <div><h2>${l('1. Collecte', '1. Collection', '1. Coleta')}</h2><p>${l('Deux bagues et un bracelet sont photographiés et pesés : 13 g au total. Leur origine est déclarée par écrit.', 'Two rings and a bracelet are photographed and weighed: 13 g in total. Their origin is declared in writing.', 'Dois anéis e uma pulseira são fotografados e pesados: 13 g no total. A origem é declarada por escrito.')}</p></div>
    <div><h2>${l('2. Analyse et fonte', '2. Analysis and melting', '2. Análise e fundição')}</h2><p>${l('Le 10 mars 2025, la fonderie partenaire reçoit les bijoux sous le lot 491504. Elle mesure un titre de 700‰ et restitue 9,10 g d’or pur.', 'On 10 March 2025 the partner foundry receives the jewels as lot 491504. It measures a fineness of 700‰ and returns 9.10 g of pure gold.', 'Em 10 de março de 2025, a fundição parceira recebe as joias no lote 491504. Ela mede um teor de 700‰ e devolve 9,10 g de ouro puro.')}</p></div>
    <div><h2>${l('3. Réemploi', '3. Reuse', '3. Reuso')}</h2><p>${l('Le 11 mars 2025, 8,55 g d’or pur sont transférés à l’atelier de Violette Stehli. La bague terminée pèse 9,360 g, en alliage 18 carats, pierre comprise.', 'On 11 March 2025, 8.55 g of pure gold are transferred to Violette Stehli’s workshop. The finished ring weighs 9.360 g, in 18 ct alloy, stone included.', 'Em 11 de março de 2025, 8,55 g de ouro puro são transferidos ao ateliê de Violette Stehli. O anel pronto pesa 9,360 g, em liga 18k, com a pedra.')}</p></div>
    <div><h2>${l('4. Enregistrement', '4. Registration', '4. Registro')}</h2><p>${l(`Le ${when}, la fiche et la photo sont enregistrées sur Ethereum, bloc ${RING.block}.`, `On ${when}, the record and the photo are registered on Ethereum, block ${RING.block}.`, `Em ${when}, a ficha e a foto são registradas na Ethereum, bloco ${RING.block}.`)}</p></div>
    <div><h2>${l('Ce que cette édition corrige', 'What this edition corrects', 'O que esta edição corrige')}</h2><p>${l('Le premier certificat du lot annonçait 13 g d’or à 999‰. Ce poids était celui des bijoux, dont le titre mesuré est de 700‰. L’heure indiquée pour l’enregistrement a aussi été remplacée par celle du bloc.', 'The first lot certificate stated 13 g of gold at 999‰. That weight was of the jewels, whose measured fineness is 700‰. The registration time was also replaced with that of the block.', 'O primeiro certificado do lote indicava 13 g de ouro a 999‰. Esse peso era o das joias, cujo teor medido é de 700‰. A hora do registro também foi trocada pela do bloco.')}</p></div>`, privacy) + page(`
    <div><h1 style="font-size:22pt">${l('Documents privés, vérifiables sans être publiés', 'Private documents, verifiable without being published', 'Documentos privados, conferíveis sem publicar')}</h1><p class="sub">${l('Ils contiennent des noms, des adresses ou des coordonnées bancaires. Rebijoux les conserve et peut les montrer à un contrôleur, qui compare alors l’empreinte du fichier avec celle-ci.', 'They contain names, addresses or bank details. Rebijoux keeps them and can show them to an auditor, who then compares the file’s fingerprint with the one below.', 'Eles têm nomes, endereços ou dados bancários. A Rebijoux os guarda e pode mostrá-los a um auditor, que compara a impressão digital do arquivo com a listada aqui.')}</p></div>
    <table>${PRIVATE.map(([, title, hash]) => `<tr><td style="width:54mm;font-size:11.5pt">${title[i]}</td><td class="hash">${hash}</td></tr>`).join('')}</table>
    <div class="proof"><div><h2>${l('Deux blockchains, deux rôles', 'Two blockchains, two roles', 'Duas blockchains, dois papéis')}</h2><p>${l('Ethereum porte le passeport de la bague : un jeton unique, lié à sa fiche et à sa photo. Bitcoin date le registre, qui réunit les empreintes des certificats, de ce rapport et des documents privés. Modifier un seul fichier après coup romprait la correspondance.', 'Ethereum carries the ring’s passport: a unique token linked to its record and photo. Bitcoin dates the register, which gathers the fingerprints of the certificates, this report and the private documents. Changing a single file afterwards would break the match.', 'A Ethereum guarda o passaporte do anel: um token único, ligado à ficha e à foto. O Bitcoin data o registro, que reúne as impressões digitais dos certificados, deste relatório e dos documentos privados. Mudar um único arquivo depois quebraria a correspondência.')}</p></div>${code(`${up}verifier.html`, scan)}</div>
    <div><h2>${l('Limites', 'Limits', 'Limites')}</h2><p>${l('La date Bitcoin prouve que ces fichiers existaient à cette date, pas avant. La blockchain ne vérifie ni le métal ni la pierre : cela reste le rôle de la fonderie et d’un gemmologue.', 'The Bitcoin date proves that these files existed on that date, not earlier. The blockchain checks neither the metal nor the stone: that remains the job of the foundry and a gemmologist.', 'A data no Bitcoin prova que os arquivos existiam naquele dia, não antes. A blockchain não confere o metal nem a pedra: isso continua sendo papel da fundição e de um gemólogo.')}</p></div>`, `${bitcoin} ${privacy}`);

  return [
    { id: 'certificat-bague', kind: 'certificate', title: ringTitle, html: html(`${ringTitle}, Rebijoux`, ring) },
    { id: 'certificat-lot-2', kind: 'certificate', title: lotTitle, html: html(`${lotTitle}, Rebijoux`, lot) },
    { id: 'rapport-tracabilite', kind: 'report', title: reportTitle, html: html(`${reportTitle}, Rebijoux`, report) }
  ];
}
