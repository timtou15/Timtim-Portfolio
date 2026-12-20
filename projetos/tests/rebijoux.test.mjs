import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ISSUER, KNOWN_FILES, LOT, RING, agreed, buildMetadata, decodeAddress, decodeString, differences, encodeCall, fineGold,
  looksPersonal, mintedBy, parseReference, reference, resolveUri, sealVerdict, sha256, shortHash, toHex, validateDraft, verdict
} from '../rebijoux/js/core.js';
import { readFileSync } from 'node:fs';
import { PIECES, photo, sheet } from '../rebijoux/js/collection.js';
import { parseProof, proofHash, readHeader, writeProof } from '../rebijoux/js/ots.js';
import { PRIVATE, documents } from '../src/rebijoux-docs.mjs';
import { qrMatrix } from '../src/qr.mjs';

const C = RING.contract;

test('referência: aceita código, link e endereço', () => {
  const ring = { contract: C, token: '1' };
  for (const text of ['RBJ-2-1', ' rbj-2-1 ', `https://etherscan.io/nft/${C}/1`, `https://etherscan.io/token/${C}?a=1`, `https://opensea.io/item/ethereum/${C}/1`, `${C}/1`, `${C} 1`, C, `https://etherscan.io/address/${C}`, C.toUpperCase().replace('0X', '0x')])
    assert.deepEqual(parseReference(text), ring, text);
  assert.equal(reference(ring), 'RBJ-2-1');
  assert.equal(reference({ contract: `0x${'a'.repeat(40)}`, token: '7' }), `0x${'a'.repeat(40)}/7`);
});

test('referência: recusa o que não entende em vez de adivinhar a peça 1', () => {
  for (const text of ['', null, 'bague', 'RBJ-9-1', 'RBJ-2', '0x123', `${C}ff`, `${C}/abc`, `${C}/${'9'.repeat(78)}`, RING.tx])
    assert.equal(parseReference(text), null, String(text));
});

test('ABI: monta chamadas e lê respostas reais do contrato', () => {
  assert.equal(encodeCall('name'), '0x06fdde03');
  assert.equal(encodeCall('ownerOf', '1'), `0x6352211e${'1'.padStart(64, '0')}`);
  assert.equal(decodeAddress('0x000000000000000000000000dafa6ef3a9550db531191de291183ff204f32c0a'), '0xdafa6ef3a9550db531191de291183ff204f32c0a');
  assert.equal(decodeString('0x0000000000000000000000000000000000000000000000000000000000000020000000000000000000000000000000000000000000000000000000000000003f68747470733a2f2f617277656176652e6e65742f724d474d736546356e76716172507754335f6861643956746867546173424139556b51326566463875435100'), RING.metadata);
});
test('ABI: respostas vazias ou cortadas viram erro', () => {
  assert.throws(() => decodeAddress('0x'), /bad-/);
  for (const hex of ['0x', undefined, `0x${'20'.padStart(64, '0')}`, `0x${'20'.padStart(64, '0')}${'ff'.padStart(64, '0')}00`]) assert.throws(() => decodeString(hex), /bad-/);
});

test('endereços: só protocolos seguros', () => {
  assert.equal(resolveUri('ipfs://abc/1.json'), 'https://ipfs.io/ipfs/abc/1.json');
  assert.equal(resolveUri('ar://abc'), 'https://arweave.net/abc');
  for (const uri of ['javascript:alert(1)', 'http://x.com', 'data:text/html,x', 'file:///c:/x', '', null]) assert.equal(resolveUri(uri), null);
});

test('ficha: aponta só os campos diferentes', () => {
  const list = Object.entries(RING.attributes).map(([trait_type, value]) => ({ trait_type, value }));
  assert.deepEqual(differences(RING.attributes, list), []);
  list[4].value = '8.000g';
  assert.deepEqual(differences(RING.attributes, list), ['Poid']);
  assert.equal(differences(RING.attributes, undefined).length, 6);
});

test('veredito: nunca chama de autêntico o que não foi conferido por inteiro', () => {
  const ok = { registered: 'ok', issuer: 'ok', sheet: 'ok', photo: 'ok' };
  assert.equal(verdict(ok), 'authentic');
  assert.equal(verdict({ ...ok, photo: 'unknown' }), 'partial');
  assert.equal(verdict({ ...ok, sheet: 'unknown' }), 'partial');
  assert.equal(verdict({ ...ok, photo: 'fail' }), 'altered');
  assert.equal(verdict({ ...ok, issuer: 'fail' }), 'foreign');
  assert.equal(verdict({ ...ok, registered: 'fail' }), 'missing');
  assert.equal(verdict({ ...ok, registered: 'unknown' }), 'unreachable');
});

test('ouro puro: bate com o recibo da fundição', () => {
  assert.equal(fineGold(LOT.received, LOT.title), LOT.recovered);
  assert.equal(fineGold(10, 750), 7.5);
});

test('SHA-256 e arquivos conhecidos', async () => {
  assert.equal(await sha256(new TextEncoder().encode('abc')), 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
  assert.equal(KNOWN_FILES[RING.photoHash], 'photo');
  assert.equal(shortHash(C), '0x1f78…82e661');
});

const draft = { name: ' Alliance ', creator: 'A', metal: 'Or', title: '750', weight: '4,2', price: '', stones: '', size: '', photoHash: 'a'.repeat(64) };
test('ateliê: validação', () => {
  assert.deepEqual(validateDraft(draft), {});
  assert.deepEqual(Object.keys(validateDraft({})).sort(), ['creator', 'metal', 'name', 'photo', 'title', 'weight']);
  assert.equal(validateDraft({ ...draft, weight: '-1' }).weight, 'weight');
  assert.equal(validateDraft({ ...draft, weight: 'abc' }).weight, 'weight');
  assert.equal(validateDraft({ ...draft, price: 'x' }).price, 'price');
});
test('ateliê: metadados sem campos vazios', () => {
  const data = buildMetadata({ ...draft, price: '1200,5' });
  assert.equal(data.name, 'Alliance');
  assert.deepEqual(data.attributes.map((a) => [a.trait_type, a.value]), [['Createur', 'A'], ['Métal', 'Or 750‰'], ['Poids', '4.200 g'], ['Prix', '1200.50 €']]);
  assert.equal(data.image_details.sha256, draft.photoHash);
});

test('QR: tamanho certo por versão, cantos no lugar e limite', () => {
  assert.equal(qrMatrix('a').length, 21);
  assert.equal(qrMatrix('a'.repeat(107)).length, 45);
  const m = qrMatrix('https://timtou15.github.io/');
  for (const [r, c] of [[0, 0], [0, m.length - 7], [m.length - 7, 0]]) assert.equal(m[r].slice(c, c + 7).join(''), '1111111');
  assert.ok(m.flat().every((v) => v === 0 || v === 1));
  assert.throws(() => qrMatrix('a'.repeat(300)), RangeError);
});

test('referência: fichas do ateliê', () => {
  assert.deepEqual(parseReference(' vs-3 '), { piece: 'VS-3' });
  assert.equal(reference({ piece: 'VS-3' }), 'VS-3');
  for (const text of ['VS-0', 'VS-99', 'VS-', 'VS-1-1']) assert.equal(parseReference(text), null);
});

test('consenso: só vale o que dois servidores respondem igual', () => {
  assert.equal(agreed(['a', 'b', 'a']), 'a');
  assert.equal(agreed(['a']), null);
  assert.equal(agreed(['a', 'b', 'c']), null);
});

test('recibo: quem criou a peça vem da transferência a partir do zero', () => {
  const pad = (hex) => `0x${hex.replace('0x', '').padStart(64, '0')}`;
  const log = { address: C, topics: ['0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef', pad('0'), pad(ISSUER), pad('1')] };
  assert.equal(mintedBy({ status: '0x1', logs: [log] }, C, '1'), ISSUER);
  assert.equal(mintedBy({ status: '0x1', logs: [log] }, C, '2'), null);
  assert.equal(mintedBy({ status: '0x0', logs: [log] }, C, '1'), null);
  assert.equal(mintedBy({ status: '0x1', logs: [{ ...log, topics: log.topics.with(1, pad('0x99')) }] }, C, '1'), null);
});

test('veredito da ficha: bloco pendente não vira data confirmada', () => {
  const ok = { listed: 'ok', sheet: 'ok', photo: 'ok', bitcoin: 'ok' };
  assert.equal(sealVerdict(ok), 'sealed');
  assert.equal(sealVerdict({ ...ok, bitcoin: 'pending' }), 'waiting');
  assert.equal(sealVerdict({ ...ok, bitcoin: 'unknown' }), 'unfinished');
  assert.equal(sealVerdict({ ...ok, photo: 'fail', bitcoin: 'pending' }), 'altered');
});

test('OpenTimestamps: lê e regrava uma prova real sem mudar um byte', async () => {
  // Prova pública de exemplo do projeto OpenTimestamps
  const bytes = new Uint8Array(readFileSync(new URL('./fixtures/merkle1.txt.ots', import.meta.url)));
  assert.equal(toHex(writeProof(await parseProof(bytes))), toHex(bytes));
  for (const cut of [0, 20, 40, bytes.length - 1]) await assert.rejects(parseProof(bytes.slice(0, cut)), /bad-proof/);
  await assert.rejects(parseProof(Uint8Array.from([...bytes, 0])), /bad-proof/);
});
test('Bitcoin: cabeçalho de bloco trocado é recusado', async () => {
  const header = '00601d3455bb9fbd966b3ea2dc42d0c22722e4c0c1729fad17210100000000000000000055087fab0c8f3f89f8bcfd4df26c504d81b0a88e04907161838c0c53001af09135edbd64943805175e955e06';
  const hash = '00000000000000000002a7c4c1e48d76c5a37902165a270156b7a8d72728a054';
  assert.equal(new Date((await readHeader(header, hash)).time).toISOString().slice(0, 10), '2023-07-24');
  await assert.rejects(readHeader(header.replace('55087f', '55087e'), hash), /bad-header/);
});

const at = (path) => readFileSync(new URL(`../rebijoux/${path}`, import.meta.url));
test('registro: todos os arquivos batem com a impressão digital e a prova é dele', async () => {
  const bytes = at('registre/registre.json');
  const { documents: list } = JSON.parse(bytes);
  assert.equal(proofHash(await parseProof(new Uint8Array(at('registre/registre.json.ots')))), await sha256(bytes));
  assert.equal(list.length, 9 + PIECES.length + PRIVATE.length);
  for (const d of list.filter((x) => x.file)) assert.equal(await sha256(at(`registre/${d.file}`)), d.sha256, d.file);
  assert.ok(list.filter((x) => x.kind === 'private').every((x) => !x.file && !x.bytes));
  for (const p of PIECES) {
    const saved = JSON.parse(at(`registre/fiches/${p.ref.toLowerCase()}.json`));
    assert.deepEqual(saved, sheet(p, await sha256(at(`images/${photo(p)}`))), `${p.ref}: rode node registre.mjs`);
  }
});

test('privacidade: documentos e fichas sem dado pessoal', () => {
  for (const text of ['joao@exemplo.com', 'FR76 3000 6000 0112 3456 7890 189', '+33 6 12 34 56 78', '06 12 34 56 78']) assert.ok(looksPersonal(text), text);
  for (const text of ['Bague 47, 0,69 ct', 'Or 750‰ 9.360 g', 'Édition 2026']) assert.ok(!looksPersonal(text), text);
  assert.equal(validateDraft({ ...draft, description: 'Cliente: ana@exemplo.com' }).description, 'personal');
  for (const lang of ['fr', 'en', 'pt']) for (const d of documents(lang)) {
    const text = d.html.replace(/<svg[\s\S]*?<\/svg>|<style[\s\S]*?<\/style>|<[^>]+>/g, ' ').replace(/0x[0-9a-f]+|\b[0-9a-f]{64}\b/g, ' ');
    assert.ok(!looksPersonal(text), `${d.id} ${lang}`);
  }
  for (const p of PIECES) assert.ok(!looksPersonal(JSON.stringify(sheet(p, ''))));
});
