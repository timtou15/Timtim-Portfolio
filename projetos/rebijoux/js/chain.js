/* Leitura da Ethereum, do Arweave e do registro no Bitcoin direto do navegador. Só leitura: nada aqui assina ou paga. */
import { ISSUER, LOTS, RING, agreed, decodeAddress, decodeString, differences, encodeCall, mintedBy, resolveUri, sealVerdict, sha256, verdict } from './core.js';
import { checkProof, parseProof, proofHash } from './ots.js';

// Servidores públicos, sem chave, de empresas diferentes
const NODES = ['https://ethereum-rpc.publicnode.com', 'https://rpc.mevblocker.io', 'https://eth.drpc.org', 'https://eth-mainnet.public.blastapi.io'];
const TIMEOUT = 8000;
const MAX_IMAGE = 25e6;

export class Reverted extends Error {}

async function ask(node, method, params) {
  const response = await fetch(node, {
    method: 'POST', headers: { 'content-type': 'application/json' }, referrerPolicy: 'no-referrer',
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }), signal: AbortSignal.timeout(TIMEOUT)
  });
  const { result, error } = await response.json();
  if (error && (error.code === 3 || /revert/i.test(error.message))) return 'revert';
  if (result === undefined || result === null) throw new Error('empty');
  return JSON.stringify(pick(method, result));
}
// Cada servidor acrescenta campos próprios ao recibo, então só o que interessa é comparado
const pick = (method, r) => (method === 'eth_getTransactionReceipt' ? { status: r.status, blockNumber: r.blockNumber, logs: r.logs.map(({ address, topics }) => ({ address, topics })) }
  : method === 'eth_getBlockByNumber' ? { timestamp: r.timestamp } : r);

/* Pergunta a todos ao mesmo tempo e só aceita o que dois servidores independentes responderem igual.
   Assim, um servidor sozinho não consegue inventar nem esconder um passaporte. */
export async function rpc(method, params) {
  const answers = [];
  const value = await new Promise((resolve) => {
    let open = NODES.length;
    NODES.forEach((node) => ask(node, method, params).then((a) => answers.push(a), () => {}).then(() => {
      const match = agreed(answers);
      if (match !== null || --open === 0) resolve(match);
    }));
  });
  if (value === null) throw new Error('offline');
  if (value === 'revert') throw new Reverted();
  return JSON.parse(value);
}
/* O mesmo arquivo do Arweave existe em vários servidores. Vale o primeiro que read() aceitar, e os outros são cancelados. */
const MIRRORS = ['https://arweave.net/', 'https://turbo-gateway.com/', 'https://ar-io.dev/'];
async function fetchAny(url, timeout, read) {
  const urls = url.startsWith(MIRRORS[0]) ? MIRRORS.map((m) => m + url.slice(MIRRORS[0].length)) : [url];
  const stop = new AbortController();
  try {
    return await Promise.any(urls.map(async (u) => {
      const response = await fetch(u, { signal: AbortSignal.any([stop.signal, AbortSignal.timeout(timeout)]), referrerPolicy: 'no-referrer' });
      if (!response.ok) throw new Error('http');
      return read(response);
    }));
  } finally { stop.abort(); }
}
const read = (contract, fn, id) => rpc('eth_call', [{ to: contract, data: encodeCall(fn, id) }, 'latest']);

/* Verifica um passaporte em quatro etapas. onStep(nome, estado, detalhe) é chamado a cada avanço:
   estados 'run', 'ok', 'fail' e 'unknown' (não deu para conferir). */
export async function verify({ contract, token }, onStep = () => {}) {
  const steps = { registered: 'unknown', issuer: 'unknown', sheet: 'unknown', photo: 'unknown' };
  const result = { contract, token, steps };
  const set = (name, state, detail) => { if (state !== 'run') steps[name] = state; onStep(name, state, detail); };
  const finish = () => ({ ...result, verdict: verdict(steps) });

  set('registered', 'run');
  let uri;
  try {
    result.holder = decodeAddress(await read(contract, 'ownerOf', token));
    uri = decodeString(await read(contract, 'tokenURI', token));
    set('registered', 'ok');
  } catch (e) {
    // 'bad-address' é a resposta vazia de um endereço que não é um contrato deste tipo
    const missing = e instanceof Reverted || e.message.startsWith('bad-');
    set('registered', missing ? 'fail' : 'unknown');
    return finish();
  }

  set('issuer', 'run');
  const ours = contract === RING.contract && token === RING.token;
  let issuer = LOTS[contract] ? 'ok' : 'fail';
  if (ours) {
    // A data e a carteira que criou a peça também são lidas da rede, não deste site
    try {
      const receipt = await rpc('eth_getTransactionReceipt', [RING.tx]);
      if (mintedBy(receipt, contract, token) !== ISSUER) issuer = 'fail';
      const block = await rpc('eth_getBlockByNumber', [receipt.blockNumber, false]);
      result.mintedAt = Number(block.timestamp) * 1000;
      result.block = Number(receipt.blockNumber);
    } catch { issuer = 'unknown'; }
  }
  set('issuer', issuer);

  set('sheet', 'run');
  try {
    result.uri = resolveUri(uri);
    if (!result.uri) throw new Error('uri');
    result.metadata = await fetchAny(result.uri, TIMEOUT * 2, (response) => response.json());
    const changed = ours ? differences(RING.attributes, result.metadata.attributes) : [];
    if (ours && result.metadata.name !== RING.name) changed.push('name');
    set('sheet', changed.length ? 'fail' : 'ok', changed.join(', '));
  } catch {
    set('sheet', 'unknown');
    set('photo', 'unknown');
    return finish();
  }

  set('photo', 'run');
  const expected = String(result.metadata?.image_details?.sha256 ?? '').toLowerCase();
  const image = resolveUri(result.metadata?.image);
  if (!/^[0-9a-f]{64}$/.test(expected) || !image) { set('photo', 'unknown'); return finish(); }
  try {
    let other = null;
    const good = await fetchAny(image, 45000, async (response) => {
      if (Number(response.headers.get('content-length')) > MAX_IMAGE) throw new Error('size');
      const bytes = await response.arrayBuffer();
      const hash = await sha256(bytes);
      if (hash !== expected) { other = hash; throw new Error('hash'); }
      return { bytes, type: /^image\/(png|jpeg|webp|avif)/.exec(response.headers.get('content-type') ?? '')?.[0] };
    }).catch((e) => { if (other) return null; throw e; });
    result.photoHash = good ? expected : other;
    if (good?.type) result.photo = new Blob([good.bytes], { type: good.type });
    set('photo', good ? 'ok' : 'fail');
  } catch { set('photo', 'unknown'); }
  return finish();
}

/* Registro de documentos e fichas: um arquivo só, carimbado no Bitcoin. base é o caminho até a raiz do site. */
const local = async (url) => {
  const response = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT * 2), cache: 'no-cache' });
  if (!response.ok) throw new Error('http');
  return new Uint8Array(await response.arrayBuffer());
};
let cached;
export const loadRegister = (base) => (cached ??= (async () => {
  const bytes = await local(`${base}registre/registre.json`);
  return { hash: await sha256(bytes), data: JSON.parse(new TextDecoder().decode(bytes)) };
})().catch((e) => { cached = null; throw e; }));
export async function checkRegister(base) {
  try {
    const { hash } = await loadRegister(base);
    const proof = await parseProof(await local(`${base}registre/registre.json.ots`));
    return proofHash(proof) === hash ? await checkProof(proof) : { state: 'fail' };
  } catch { return { state: 'unknown' }; }
}

/* Confere a ficha de uma joia do ateliê: está no registro, não mudou, a foto é a mesma e o registro está no Bitcoin. */
export async function verifyPiece({ piece }, base, onStep = () => {}) {
  const steps = { listed: 'unknown', sheet: 'unknown', photo: 'unknown', bitcoin: 'unknown' };
  const result = { piece, steps };
  const set = (name, state) => { if (state !== 'run') steps[name] = state; onStep(name, state); };
  const finish = () => ({ ...result, verdict: sealVerdict(steps) });
  set('listed', 'run');
  let entry;
  try {
    entry = (await loadRegister(base)).data.documents.find((d) => d.ref === piece && d.kind === 'sheet');
    set('listed', entry ? 'ok' : 'fail');
  } catch { set('listed', 'unknown'); }
  if (!entry) return finish();
  set('sheet', 'run');
  try {
    const bytes = await local(`${base}registre/${entry.file}`);
    set('sheet', await sha256(bytes) === entry.sha256 ? 'ok' : 'fail');
    if (steps.sheet !== 'ok') return finish();
    result.metadata = JSON.parse(new TextDecoder().decode(bytes));
  } catch { set('sheet', 'unknown'); return finish(); }
  set('photo', 'run');
  try {
    const bytes = await local(base + result.metadata.image);
    result.photoHash = await sha256(bytes);
    result.photo = new Blob([bytes], { type: 'image/webp' });
    set('photo', result.photoHash === result.metadata.image_details.sha256 ? 'ok' : 'fail');
  } catch { set('photo', 'unknown'); }
  set('bitcoin', 'run');
  result.seal = await checkRegister(base);
  set('bitcoin', result.seal.state);
  return finish();
}
