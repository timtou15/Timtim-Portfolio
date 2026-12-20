/* Carimbo de data no Bitcoin pelo protocolo aberto OpenTimestamps, sem carteira e sem taxa.
   Só a impressão digital misturada com um número aleatório sai do navegador, nunca o arquivo.
   Uma prova é uma árvore: cada passo transforma a mensagem até chegar à raiz de um bloco. */
import { sha256, toHex } from './core.js';

const CALENDARS = ['https://a.pool.opentimestamps.org', 'https://b.pool.opentimestamps.org', 'https://a.pool.eternitywall.com'];
const TRUSTED = /^https:\/\/([a-z0-9-]+\.)+(opentimestamps\.org|eternitywall\.com)$/;
const EXPLORERS = ['https://blockstream.info/api', 'https://mempool.space/api'];

export const fromHex = (hex) => Uint8Array.from(hex.match(/../g) ?? [], (b) => parseInt(b, 16));
const hashBytes = async (data) => fromHex(await sha256(data));
const join = (...parts) => {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  parts.reduce((at, p) => { out.set(p, at); return at + p.length; }, 0);
  return out;
};

const MAGIC = fromHex('004f70656e54696d657374616d7073000050726f6f6600bf89e2e884e8929401');
const BITCOIN = '0588960d73d71901';
const PENDING = '83dfe30d2ef90c8e';
const SHA256 = 0x08, APPEND = 0xf0, PREPEND = 0xf1;

class Reader {
  constructor(bytes) { this.bytes = bytes; this.at = 0; }
  take(n) {
    if (this.at + n > this.bytes.length) throw new Error('bad-proof');
    return this.bytes.subarray(this.at, this.at += n);
  }
  byte() { return this.take(1)[0]; }
  number() {
    let value = 0, scale = 1, b;
    do { b = this.byte(); value += (b & 0x7f) * scale; scale *= 128; if (scale > 2 ** 49) throw new Error('bad-proof'); } while (b & 0x80);
    return value;
  }
  block() { const size = this.number(); if (size > 8192) throw new Error('bad-proof'); return this.take(size); }
}
const varint = (n) => { const out = []; do { out.push((n % 128) | (n >= 128 ? 0x80 : 0)); n = Math.floor(n / 128); } while (n); return Uint8Array.from(out); };
const varblock = (bytes) => join(varint(bytes.length), bytes);

async function apply(tag, arg, message) {
  if (tag === SHA256) return hashBytes(message);
  if (tag === APPEND) return join(message, arg);
  if (tag === PREPEND) return join(arg, message);
  throw new Error('unsupported');
}

/* nó = { message, seals: [{ type, payload }], steps: [{ tag, arg, next }] } */
async function readNode(reader, message, depth = 0) {
  if (depth > 400 || message.length > 8192) throw new Error('bad-proof');
  const node = { message, seals: [], steps: [] };
  let more = true;
  while (more) {
    let tag = reader.byte();
    more = tag === 0xff;
    if (more) tag = reader.byte();
    if (tag === 0) node.seals.push({ type: toHex(reader.take(8)), payload: reader.block() });
    else {
      const arg = tag === APPEND || tag === PREPEND ? reader.block() : null;
      node.steps.push({ tag, arg, next: await readNode(reader, await apply(tag, arg, message), depth + 1) });
    }
  }
  return node;
}
function writeNode(node) {
  const items = [
    ...node.seals.map((s) => join([0], fromHex(s.type), varblock(s.payload))),
    ...node.steps.map((s) => join([s.tag], s.arg ? varblock(s.arg) : [], writeNode(s.next)))
  ];
  return join(...items.flatMap((item, i) => (i < items.length - 1 ? [[0xff], item] : [item])));
}

export async function parseProof(bytes) {
  const reader = new Reader(bytes);
  if (toHex(reader.take(MAGIC.length)) !== toHex(MAGIC) || reader.byte() !== SHA256) throw new Error('bad-proof');
  const root = await readNode(reader, reader.take(32));
  if (reader.at !== bytes.length) throw new Error('bad-proof');
  return root;
}
export const writeProof = (root) => join(MAGIC, [SHA256], root.message, writeNode(root));
export const proofHash = (root) => toHex(root.message);

const get = async (url, type = 'text') => {
  const response = await fetch(url, { signal: AbortSignal.timeout(12000), referrerPolicy: 'no-referrer' });
  if (!response.ok) throw new Error('http');
  return response[type]();
};
const nodes = (node) => [node, ...node.steps.flatMap((s) => nodes(s.next))];
const merge = (into, from) => { into.seals.push(...from.seals); into.steps.push(...from.steps); };

/* Envia a impressão digital a três calendários independentes. Um basta para a prova valer. */
export async function stamp(hash) {
  const nonce = crypto.getRandomValues(new Uint8Array(16));
  const message = fromHex(hash);
  const mixed = join(message, nonce);
  const commitment = { message: await hashBytes(mixed), seals: [], steps: [] };
  const answers = await Promise.allSettled(CALENDARS.map(async (url) => {
    const response = await fetch(`${url}/digest`, { method: 'POST', body: commitment.message, signal: AbortSignal.timeout(15000), referrerPolicy: 'no-referrer' });
    if (!response.ok) throw new Error('http');
    return readNode(new Reader(new Uint8Array(await response.arrayBuffer())), commitment.message);
  }));
  answers.filter((a) => a.status === 'fulfilled').forEach((a) => merge(commitment, a.value));
  if (!commitment.seals.length && !commitment.steps.length) throw new Error('offline');
  return { message, seals: [], steps: [{ tag: APPEND, arg: nonce, next: { message: mixed, seals: [], steps: [{ tag: SHA256, arg: null, next: commitment }] } }] };
}

/* Busca nos calendários o caminho até o bloco, que aparece algumas horas depois do envio. */
export async function upgrade(root) {
  const waiting = nodes(root).flatMap((node) => node.seals.filter((s) => s.type === PENDING).map((s) => ({ node, url: new TextDecoder().decode(new Reader(s.payload).block()) })));
  const found = await Promise.allSettled(waiting.filter((w) => TRUSTED.test(w.url)).map(async ({ node, url }) => {
    const bytes = new Uint8Array(await get(`${url}/timestamp/${toHex(node.message)}`, 'arrayBuffer'));
    const path = await readNode(new Reader(bytes), node.message);
    if (!nodes(path).some((n) => n.seals.some((s) => s.type === BITCOIN))) throw new Error('waiting');
    merge(node, path);
    node.seals = node.seals.filter((s) => s.type !== PENDING);
  }));
  return found.some((f) => f.status === 'fulfilled');
}

/* Confere o cabeçalho aqui mesmo: a prova de trabalho do bloco não dá para falsificar no explorador. */
export async function readHeader(hex, blockHash) {
  const header = fromHex(hex);
  if (header.length !== 80) throw new Error('bad-header');
  const real = toHex((await hashBytes(await hashBytes(header))).reverse());
  if (real !== blockHash || !/^0{16}/.test(real)) throw new Error('bad-header');
  return { hash: real, root: toHex(header.subarray(36, 68)), time: new DataView(header.buffer).getUint32(68, true) * 1000 };
}
async function bitcoinBlock(height) {
  for (const api of EXPLORERS) {
    try {
      const hash = (await get(`${api}/block-height/${height}`)).trim();
      return await readHeader((await get(`${api}/block/${hash}/header`)).trim(), hash);
    } catch { /* tenta o próximo explorador */ }
  }
  throw new Error('offline');
}

/* Devolve { state: 'ok', height, time, hash } | 'pending' | 'fail' | 'unknown'. */
export async function checkProof(root) {
  const sealed = () => nodes(root).flatMap((n) => n.seals.filter((s) => s.type === BITCOIN).map((s) => ({ message: toHex(n.message), height: new Reader(s.payload).number() })));
  if (!sealed().length) await upgrade(root);
  const list = sealed().sort((a, b) => a.height - b.height);
  if (!list.length) return { state: 'pending' };
  let wrong = false;
  for (const { message, height } of list) {
    try {
      const block = await bitcoinBlock(height);
      if (block.root === message) return { state: 'ok', height, time: block.time, hash: block.hash };
      wrong = true;
    } catch { /* este bloco não pôde ser lido */ }
  }
  return { state: wrong ? 'fail' : 'unknown' };
}
