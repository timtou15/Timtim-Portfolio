/* Peças de interface usadas em mais de uma página. */
import { $, esc } from '../../shared/js/dom.js';
import { initShell } from '../../shared/js/shell.js';
import { ISSUER, RING, reference, shortHash } from './core.js';
import { checkRegister, verify, verifyPiece } from './chain.js';

const lang = document.documentElement.lang.slice(0, 2);
const index = Math.max(0, ['fr', 'en', 'pt'].indexOf(lang));
/* l('francês', 'inglês', 'português') devolve o texto do idioma da página. */
export const l = (...texts) => texts[index];
export const up = lang === 'fr' ? '' : '../';
export const pick = (text) => text?.[lang] ?? '';
export const decimal = (n, digits = 2) => n.toLocaleString(l('fr-FR', 'en-GB', 'pt-BR'), { minimumFractionDigits: digits, maximumFractionDigits: digits });

export const moment = (ms) => `${new Date(ms).toLocaleString(l('fr-FR', 'en-GB', 'pt-BR'), { dateStyle: 'long', timeStyle: 'short', timeZone: 'UTC' })} UTC`;

export const start = () => initShell({
  worker: `${up}sw.js`,
  labels: l(
    { open: 'Ouvrir le menu', close: 'Fermer le menu', light: 'Passer au thème clair', dark: 'Passer au thème sombre' },
    { open: 'Open menu', close: 'Close menu', light: 'Use light theme', dark: 'Use dark theme' },
    { open: 'Abrir menu', close: 'Fechar menu', light: 'Usar tema claro', dark: 'Usar tema escuro' })
});

export const ringReference = reference(RING);
export const verifyUrl = (ref) => new URL(`verifier.html?ref=${encodeURIComponent(ref)}`, location.href).href;

const STEPS = {
  listed: l('Registre de Rebijoux', 'Rebijoux register', 'Registro da Rebijoux'),
  registered: l('Enregistrement sur Ethereum', 'Record on Ethereum', 'Registro na Ethereum'),
  issuer: l('Émetteur', 'Issuer', 'Emissor'),
  sheet: l('Fiche du bijou', 'Jewel record', 'Ficha da joia'),
  photo: l('Photo du bijou', 'Photo of the jewel', 'Foto da joia'),
  bitcoin: l('Date sur Bitcoin', 'Date on Bitcoin', 'Data no Bitcoin')
};
const ORDER = { ring: ['registered', 'issuer', 'sheet', 'photo'], piece: ['listed', 'sheet', 'photo', 'bitcoin'] };
const TEXT = {
  listed: {
    run: l('Lecture du registre…', 'Reading the register…', 'Lendo o registro…'),
    ok: l('L’empreinte de la fiche y figure.', 'The record’s fingerprint is listed.', 'A impressão digital da ficha está lá.'),
    fail: l('Cette fiche n’y figure pas.', 'This record is not listed.', 'Esta ficha não está lá.'),
    unknown: l('Le registre n’a pas pu être lu.', 'The register could not be read.', 'Não foi possível ler o registro.')
  },
  bitcoin: {
    run: l('Lecture de la preuve et du bloc…', 'Reading the proof and the block…', 'Lendo a prova e o bloco…'),
    ok: l('Le registre est inscrit dans un bloc.', 'The register is written in a block.', 'O registro está gravado em um bloco.'),
    pending: l('Preuve envoyée, le bloc arrive en quelques heures.', 'Proof sent, the block takes a few hours.', 'Prova enviada, o bloco sai em algumas horas.'),
    fail: l('Le registre ne correspond pas à sa preuve.', 'The register does not match its proof.', 'O registro não corresponde à prova.'),
    unknown: l('Bitcoin n’a pas pu être consulté.', 'Bitcoin could not be reached.', 'Não foi possível consultar o Bitcoin.')
  },
  registered: {
    run: l('Lecture du contrat…', 'Reading the contract…', 'Lendo o contrato…'),
    ok: l('Le passeport existe sur la blockchain.', 'The passport exists on the blockchain.', 'O passaporte existe na blockchain.'),
    fail: l('Aucun passeport à cette référence.', 'No passport under this reference.', 'Nenhum passaporte com esta referência.'),
    unknown: l('Deux serveurs Ethereum n’ont pas pu confirmer.', 'Two Ethereum servers could not confirm it.', 'Dois servidores da Ethereum não puderam confirmar.')
  },
  issuer: {
    run: l('Comparaison avec les contrats de Rebijoux…', 'Comparing with Rebijoux contracts…', 'Comparando com os contratos da Rebijoux…'),
    ok: l('Créé par le portefeuille de Rebijoux.', 'Created by the Rebijoux wallet.', 'Criado pela carteira da Rebijoux.'),
    fail: l('Ce contrat n’a pas été publié par Rebijoux.', 'This contract was not published by Rebijoux.', 'Este contrato não foi publicado pela Rebijoux.'),
    unknown: l('La transaction d’origine n’a pas pu être lue.', 'The original transaction could not be read.', 'Não foi possível ler a transação original.')
  },
  sheet: {
    run: l('Téléchargement de la fiche…', 'Downloading the record…', 'Baixando a ficha…'),
    ok: l('La fiche enregistrée est lisible et conforme.', 'The stored record is readable and consistent.', 'A ficha gravada está legível e confere.'),
    fail: l('La fiche diffère de celle affichée ici.', 'The record differs from the one shown here.', 'A ficha é diferente da exibida aqui.'),
    unknown: l('La fiche n’a pas pu être lue.', 'The record could not be read.', 'Não foi possível ler a ficha.')
  },
  photo: {
    run: l('Calcul de l’empreinte SHA-256 de la photo…', 'Computing the photo’s SHA-256 fingerprint…', 'Calculando a impressão digital SHA-256 da foto…'),
    ok: l('Empreinte identique à celle enregistrée.', 'Fingerprint matches the recorded one.', 'Impressão digital idêntica à gravada.'),
    fail: l('La photo a été modifiée.', 'The photo has been changed.', 'A foto foi alterada.'),
    unknown: l('La photo n’a pas pu être contrôlée.', 'The photo could not be checked.', 'Não foi possível conferir a foto.')
  }
};
const VERDICTS = {
  sealed: ['ok', l('Fiche intacte et datée', 'Record intact and dated', 'Ficha intacta e datada'), l('La fiche et la photo n’ont pas changé depuis leur inscription sur Bitcoin. Cela ne certifie ni le métal ni les pierres.', 'The record and the photo have not changed since they were written to Bitcoin. This does not certify the metal or the stones.', 'A ficha e a foto não mudaram desde a gravação no Bitcoin. Isso não certifica o metal nem as pedras.')],
  waiting: ['warn', l('Fiche intacte, date en attente', 'Record intact, date pending', 'Ficha intacta, data pendente'), l('La fiche et la photo correspondent au registre. Le bloc Bitcoin qui fixera la date n’est pas encore sorti.', 'The record and the photo match the register. The Bitcoin block that will fix the date is not out yet.', 'A ficha e a foto conferem com o registro. O bloco do Bitcoin que vai fixar a data ainda não saiu.')],
  unfinished: ['warn', l('Vérification incomplète', 'Incomplete check', 'Verificação incompleta'), l('Une étape n’a pas abouti. Réessayez dans un instant.', 'One step did not finish. Try again in a moment.', 'Uma etapa não terminou. Tente de novo em instantes.')],
  authentic: ['ok', l('Passeport authentique', 'Authentic passport', 'Passaporte autêntico'), l('La fiche et la photo sont celles que Rebijoux a enregistrées.', 'The record and the photo are the ones Rebijoux registered.', 'A ficha e a foto são as que a Rebijoux registrou.')],
  partial: ['warn', l('Vérification incomplète', 'Incomplete check', 'Verificação incompleta'), l('Le passeport existe, mais une étape n’a pas abouti. Réessayez dans un instant.', 'The passport exists, but one step did not finish. Try again in a moment.', 'O passaporte existe, mas uma etapa não terminou. Tente de novo em instantes.')],
  altered: ['bad', l('Données différentes', 'Data mismatch', 'Dados diferentes'), l('Ne vous fiez pas à cette fiche et contactez Rebijoux.', 'Do not rely on this record and contact Rebijoux.', 'Não confie nesta ficha e fale com a Rebijoux.')],
  foreign: ['bad', l('Pas un passeport Rebijoux', 'Not a Rebijoux passport', 'Não é um passaporte Rebijoux'), l('Ce jeton existe, mais il vient d’un autre émetteur.', 'This token exists, but it comes from another issuer.', 'Este token existe, mas é de outro emissor.')],
  missing: ['bad', l('Passeport introuvable', 'Passport not found', 'Passaporte não encontrado'), l('Vérifiez la référence inscrite sur votre certificat.', 'Check the reference printed on your certificate.', 'Confira a referência impressa no certificado.')],
  unreachable: ['warn', l('Réseau indisponible', 'Network unavailable', 'Rede indisponível'), l('Impossible de joindre Ethereum. Cela ne dit rien sur le bijou, réessayez plus tard.', 'Ethereum could not be reached. This says nothing about the jewel, try again later.', 'Não foi possível acessar a Ethereum. Isso não diz nada sobre a joia, tente mais tarde.')]
};

const record = (result, photo) => `
  <details open><summary>${l('Ce qui est enregistré', 'What is on record', 'O que está gravado')}</summary>
    <div class="record">${photo ? `<img src="${photo}" alt="${l('Photo enregistrée du bijou', 'Registered photo of the jewel', 'Foto registrada da joia')}" width="996" height="1328">` : ''}
    <dl><dt>${l('Nom', 'Name', 'Nome')}</dt><dd lang="fr">${esc(result.metadata.name ?? '')}</dd>
      ${(Array.isArray(result.metadata.attributes) ? result.metadata.attributes.slice(0, 20) : []).map((a) => `<dt lang="fr">${esc(a.trait_type ?? '')}</dt><dd lang="fr">${esc(a.value ?? '')}</dd>`).join('')}
      ${result.photoHash ? `<dt>SHA-256</dt><dd class="hash">${result.photoHash}</dd>` : ''}
      ${result.mintedAt ? `<dt>${l('Date lue sur Ethereum', 'Date read from Ethereum', 'Data lida na Ethereum')}</dt><dd>${moment(result.mintedAt)}, ${l('bloc', 'block', 'bloco')} ${result.block}</dd>` : ''}
      ${result.seal?.state === 'ok' ? `<dt>${l('Date lue sur Bitcoin', 'Date read from Bitcoin', 'Data lida no Bitcoin')}</dt><dd>${moment(result.seal.time)}, ${l('bloc', 'block', 'bloco')} ${result.seal.height}</dd>` : ''}
      ${result.holder ? `<dt>${l('Portefeuille qui détient le jeton', 'Wallet holding the token', 'Carteira que guarda o token')}</dt><dd>${result.holder === ISSUER ? 'Rebijoux, ' : ''}<span class="hash">${shortHash(result.holder)}</span></dd>` : ''}</dl></div></details>`;

let photoUrl = '';
/* Roda a verificação dentro de box e mostra cada etapa enquanto acontece. */
export async function runVerification(box, ref) {
  box.hidden = false;
  box.innerHTML = `<ol class="checks">${ORDER[ref.piece ? 'piece' : 'ring'].map((k) => `<li data-step="${k}" data-state="wait"><b>${STEPS[k]}</b><span></span></li>`).join('')}</ol><div class="verdict" role="status" aria-live="polite"></div>`;
  const onStep = (name, state) => {
    const row = $(`[data-step=${name}]`, box);
    row.dataset.state = state;
    $('span', row).textContent = TEXT[name][state] ?? '';
  };
  const result = await (ref.piece ? verifyPiece(ref, up, onStep) : verify(ref, onStep));
  const [tone, title, text] = VERDICTS[result.verdict];
  // A foto e os dados de outro emissor não aparecem com a nossa marca em volta
  const ours = result.steps.issuer === 'ok' || result.steps.listed === 'ok';
  URL.revokeObjectURL(photoUrl);
  photoUrl = ours && result.photo ? URL.createObjectURL(result.photo) : '';
  const out = $('.verdict', box);
  out.dataset.tone = tone;
  out.innerHTML = `<h3>${title}</h3><p>${text}</p>${ours && result.metadata ? record(result, photoUrl) : ''}
    ${result.steps.registered === 'ok' ? `<a href="https://etherscan.io/nft/${result.contract}/${result.token}" target="_blank" rel="noopener">${l('Voir sur Etherscan', 'View on Etherscan', 'Ver no Etherscan')}</a>` : ''}
    ${result.seal?.state === 'ok' ? `<a href="https://mempool.space/block/${result.seal.hash}" target="_blank" rel="noopener">${l('Voir le bloc Bitcoin', 'View the Bitcoin block', 'Ver o bloco do Bitcoin')}</a>` : ''}`;
  return result;
}

const SEAL = {
  pending: ['warn', l('Le registre attend son bloc Bitcoin', 'The register is waiting for its Bitcoin block', 'O registro aguarda o bloco do Bitcoin'), l('La preuve est envoyée. La date est fixée en quelques heures.', 'The proof has been sent. The date is fixed within a few hours.', 'A prova já foi enviada. A data é fixada em algumas horas.')],
  fail: ['bad', l('Registre modifié', 'Register changed', 'Registro alterado'), TEXT.bitcoin.fail],
  unknown: ['warn', l('Bitcoin indisponible', 'Bitcoin unavailable', 'Bitcoin indisponível'), l('La date n’a pas pu être lue. Réessayez plus tard.', 'The date could not be read. Try again later.', 'Não foi possível ler a data. Tente mais tarde.')]
};
/* Texto pronto de um carimbo: [tom, título, frase, link]. */
export function describeSeal(seal) {
  if (seal.state !== 'ok') return SEAL[seal.state];
  return ['ok', l('Registre daté sur Bitcoin', 'Register dated on Bitcoin', 'Registro datado no Bitcoin'), `${moment(seal.time)}, ${l('bloc', 'block', 'bloco')} ${seal.height}.`,
    `<a href="https://mempool.space/block/${seal.hash}" target="_blank" rel="noopener">${l('Voir le bloc', 'View the block', 'Ver o bloco')}</a>`];
}
export async function showSeal(box) {
  box.innerHTML = `<p class="soft">${TEXT.bitcoin.run}</p>`;
  const [tone, title, text, link = ''] = describeSeal(await checkRegister(up));
  box.dataset.tone = tone;
  box.innerHTML = `<h3>${title}</h3><p>${text}</p>${link}`;
}

/* Prévia do certificado para um rascunho do ateliê. Os certificados de verdade são os PDFs do registro. */
const certificate = ({ name, creator, rows, photoHash }) => `<article class="cert is-draft">
    <header><svg class="seal" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="30" fill="none" stroke="currentColor" stroke-width="1.5"/><circle cx="32" cy="26" r="9" fill="none" stroke="currentColor" stroke-width="6"/><path fill="currentColor" d="M20 42h24v7H20z"/></svg>
      <p class="cert-kind">${l('Brouillon, non enregistré', 'Draft, not registered', 'Rascunho, não registrado')}</p>
      <h2>${esc(name)}</h2><p>${l('Créé par', 'Made by', 'Criado por')} ${esc(creator)}</p></header>
    <dl>${rows.filter(([, v]) => v).map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
    <section><h3>${l('Empreinte SHA-256 de la photo', 'SHA-256 fingerprint of the photo', 'Impressão digital SHA-256 da foto')}</h3><p class="hash">${esc(photoHash)}</p></section>
    <p class="cert-note">${l('Ce document est un aperçu. Il ne devient un certificat qu’après validation par Rebijoux.', 'This document is a preview. It only becomes a certificate once Rebijoux validates it.', 'Este documento é uma prévia. Ele só vira certificado depois da validação da Rebijoux.')}</p>
  </article>`;

export function openCertificate(dialog, data) {
  dialog.innerHTML = `<div class="dialog-bar"><button type="button" class="btn" data-print>${l('Imprimer ou créer un PDF', 'Print or save as PDF', 'Imprimir ou salvar em PDF')}</button><button type="button" class="btn ghost" data-close>${l('Fermer', 'Close', 'Fechar')}</button></div>${certificate(data)}`;
  $('[data-print]', dialog).addEventListener('click', () => print());
  dialog.showModal();
  dialog.scrollTop = 0;
}
export { shortHash };
