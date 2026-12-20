/* Regras do passaporte, sem DOM e sem rede: dá para testar tudo com node --test. */
import { findPiece } from './collection.js';

/* Só estes contratos foram publicados pela Rebijoux. A lista fica no código de propósito:
   qualquer contrato pode dizer que pertence à Rebijoux, então perguntar a ele não prova nada. */
export const ISSUER = '0xdafa6ef3a9550db531191de291183ff204f32c0a';
export const LOTS = {
  '0x1f784ef8c8637f9dd4e5d7ddf3d76c5c3b82e661': { lot: 2 }
};

export const RING = {
  contract: '0x1f784ef8c8637f9dd4e5d7ddf3d76c5c3b82e661',
  token: '1',
  tx: '0xaada7fb273304c7de7a74835b5d112052df5fc8f8e34ff343fb909fe14d5463b',
  block: 22491596,
  mintedAt: '2025-05-15T22:50:59Z',
  metadata: 'https://arweave.net/rMGMseF5nvqarPwT3_had9VthgTasBA9UkQ2efF8uCQ',
  photoHash: 'b61cda43d2cd62711f0654a64a33d3baf2f65b7a60d1621b765e830c304eeffa',
  name: 'Bague solitaire en or 18 carats avec émeraude, finition torsadée et texturée',
  creator: 'Violette Stehli',
  // Como está gravado na rede, para comparar com a leitura ao vivo
  attributes: { Createur: 'Violette Stehli', Métal: 'Or jaune 18k', Pierres: 'émeraude naturelle 0.69 carats', Taille: 'Tour de doigt taille 47', Poid: '9.360g', Prix: '3300.00 €' }
};

/* Arquivos fora do registro que o site reconhece: a foto ligada à Ethereum e os dois certificados antigos. */
export const KNOWN_FILES = {
  [RING.photoHash]: 'photo',
  '921d8f74e0384a2f149653c11649a67d2266054636ae29df387720fe08236e37': 'old',
  '5d39e53fd45a132834ba19b3e677e854cbec3259f17b3aa9a88ce4096c3c00b4': 'old'
};

/* Aceita link do Etherscan ou OpenSea, "0x…/1", "0x… 1", "RBJ-2-1" (lote e peça) ou "VS-3" (ficha do ateliê).
   Devolve null se não entender. */
export function parseReference(text) {
  const value = String(text ?? '').trim();
  const own = /^RBJ-(\d{1,4})-(\d{1,10})$/i.exec(value);
  if (own) {
    const contract = Object.keys(LOTS).find((c) => LOTS[c].lot === Number(own[1]));
    return contract ? { contract, token: String(Number(own[2])) } : null;
  }
  const sheet = /^VS-(\d{1,3})$/i.exec(value);
  if (sheet) return findPiece(`VS-${Number(sheet[1])}`) ? { piece: `VS-${Number(sheet[1])}` } : null;
  const address = /0x[0-9a-f]{40}(?![0-9a-f])/i.exec(value);
  if (!address) return null;
  const rest = value.slice(address.index + 42);
  const token = /^(?:\/|\s|#|:|\?a=|\/instance\/)+(\d{1,78})(?!\d)/.exec(rest);
  if (!token && /\S/.test(rest.replace(/^[/#?]+$/, ''))) return null;
  const id = token ? BigInt(token[1]) : 1n;
  if (id >= 2n ** 256n) return null;
  return { contract: address[0].toLowerCase(), token: id.toString() };
}
export const reference = ({ contract, token, piece }) => piece ?? (LOTS[contract] ? `RBJ-${LOTS[contract].lot}-${token}` : `${contract}/${token}`);

/* ABI: só o que o ERC-721 devolve nas leituras que fazemos. */
export const SELECTORS = { name: '06fdde03', ownerOf: '6352211e', tokenURI: 'c87b56dd' };
export const encodeCall = (fn, id) => `0x${SELECTORS[fn]}${id === undefined ? '' : BigInt(id).toString(16).padStart(64, '0')}`;
export function decodeAddress(hex) {
  if (!/^0x[0-9a-f]{64}$/i.test(hex ?? '')) throw new Error('bad-address');
  return `0x${hex.slice(-40).toLowerCase()}`;
}
export function decodeString(hex) {
  const data = String(hex ?? '').slice(2);
  const word = (i) => Number(BigInt(`0x${data.slice(i, i + 64) || 'x'}`));
  let start, size;
  try { start = word(0) * 2; size = word(start) * 2; } catch { throw new Error('bad-string'); }
  if (start + 64 + size > data.length) throw new Error('bad-string');
  const bytes = data.slice(start + 64, start + 64 + size).match(/../g) ?? [];
  return new TextDecoder().decode(Uint8Array.from(bytes, (b) => parseInt(b, 16)));
}

/* Endereços de arquivos descentralizados viram https. Qualquer outro protocolo é recusado. */
export function resolveUri(uri) {
  const value = String(uri ?? '').trim();
  if (value.startsWith('ipfs://')) return `https://ipfs.io/ipfs/${value.slice(7).replace(/^ipfs\//, '')}`;
  if (value.startsWith('ar://')) return `https://arweave.net/${value.slice(5)}`;
  if (/^data:application\/json[;,]/.test(value)) return value;
  return /^https:\/\//.test(value) ? value : null;
}

export const toHex = (buffer) => Array.from(new Uint8Array(buffer), (b) => b.toString(16).padStart(2, '0')).join('');
export const sha256 = async (data) => toHex(await crypto.subtle.digest('SHA-256', data));
export const shortHash = (s, n = 6) => (s.length > n * 2 + 3 ? `${s.slice(0, n)}…${s.slice(-n)}` : s);

/* Compara a ficha exibida com a que está gravada. Devolve os nomes dos campos diferentes. */
export function differences(shown, recorded) {
  const found = Object.fromEntries((recorded ?? []).map((a) => [a.trait_type, String(a.value)]));
  return Object.keys(shown).filter((k) => found[k] !== shown[k]);
}

/* Veredito final. steps: { registered, issuer, sheet, photo }, cada um 'ok' | 'fail' | 'unknown'. */
export function verdict(steps) {
  if (steps.registered === 'unknown') return 'unreachable';
  if (steps.registered === 'fail') return 'missing';
  if (steps.issuer === 'fail') return 'foreign';
  if (steps.sheet === 'fail' || steps.photo === 'fail') return 'altered';
  return Object.values(steps).every((s) => s === 'ok') ? 'authentic' : 'partial';
}
/* Veredito de uma ficha do ateliê. steps: { listed, sheet, photo, bitcoin }. 'pending' = o bloco ainda não saiu. */
export function sealVerdict(steps) {
  const all = Object.values(steps);
  if (all.includes('fail')) return 'altered';
  if (all.includes('unknown')) return 'unfinished';
  return steps.bitcoin === 'pending' ? 'waiting' : 'sealed';
}

/* Duas respostas iguais de servidores diferentes valem mais que uma. answers: textos na ordem de chegada.
   Devolve o texto em que dois concordam, ou null. */
export const agreed = (answers) => answers.find((a, i) => answers.indexOf(a) !== i) ?? null;

/* O criador da peça aparece no recibo da transação como transferência a partir do endereço zero. */
export function mintedBy(receipt, contract, token) {
  const log = receipt?.status === '0x1' && receipt.logs?.find((x) => x.address?.toLowerCase() === contract && x.topics?.[0] === TRANSFER && /^0x0{64}$/.test(x.topics[1]) && BigInt(x.topics[3] ?? -1) === BigInt(token));
  return log ? decodeAddress(log.topics[2]) : null;
}
const TRANSFER = '0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef';

/* Ouro puro contido em uma liga: 13 g a 700‰ têm 9,10 g. */
export const fineGold = (grams, title) => Math.round(grams * title) / 1000;

export const LOT = { received: 13, title: 700, recovered: 9.1, transferred: 8.55, ring: 9.36 };

/* Rascunho de passaporte feito no ateliê. */
export const TITLES = [375, 585, 750, 916, 999];
/* O que vai para uma blockchain não pode ser apagado, então a ficha recusa contato e dado bancário. */
export const looksPersonal = (text) => /[^\s@]+@[^\s@]+\.[a-z]{2,}/i.test(text) || /\b[a-z]{2}\d{2}(?: ?[a-z0-9]{4}){3,}/i.test(text) || /(?:\+|\b0)\d(?:[ .()-]*\d){8,}/.test(text);
export function validateDraft(d) {
  const errors = {};
  for (const key of ['name', 'creator', 'metal', 'stones', 'size', 'description']) if (looksPersonal(String(d[key] ?? ''))) errors[key] = 'personal';
  const number = (v) => Number(String(v ?? '').replace(',', '.'));
  for (const key of ['name', 'creator', 'metal']) if (!String(d[key] ?? '').trim()) errors[key] = 'required';
  if (!(number(d.weight) > 0 && number(d.weight) <= 5000)) errors.weight = 'weight';
  if (!TITLES.includes(Number(d.title))) errors.title = 'required';
  if (String(d.price ?? '').trim() && !(number(d.price) >= 0)) errors.price = 'price';
  if (!/^[0-9a-f]{64}$/.test(d.photoHash ?? '')) errors.photo = 'photo';
  return errors;
}
/* Metadados no formato ERC-721, com a mesma estrutura usada no anel já registrado. */
export function buildMetadata(d) {
  const number = (v) => Number(String(v).replace(',', '.'));
  const attributes = [
    ['Createur', d.creator.trim()], ['Métal', `${d.metal.trim()} ${d.title}‰`],
    ['Pierres', d.stones?.trim()], ['Taille', d.size?.trim()],
    ['Poids', `${number(d.weight).toFixed(3)} g`], ['Prix', String(d.price ?? '').trim() && `${number(d.price).toFixed(2)} €`]
  ].filter(([, v]) => v).map(([trait_type, value]) => ({ trait_type, value }));
  return {
    name: d.name.trim(), description: (d.description ?? '').trim(), created_by: d.creator.trim(), attributes,
    image: '', image_details: { sha256: d.photoHash, bytes: d.photoBytes, format: d.photoType, width: d.photoWidth, height: d.photoHeight }
  };
}
