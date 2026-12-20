/* Gerador de QR Code (modo byte, correção M, versões 1 a 10), sem dependências. */
// [códigos de correção por bloco, blocos do grupo 1, dados por bloco 1, blocos do grupo 2, dados por bloco 2]
const BLOCKS = [null, [10, 1, 16, 0, 0], [16, 1, 28, 0, 0], [26, 1, 44, 0, 0], [18, 2, 32, 0, 0], [24, 2, 43, 0, 0],
  [16, 4, 27, 0, 0], [18, 4, 31, 0, 0], [22, 2, 38, 2, 39], [22, 3, 36, 2, 37], [26, 4, 43, 1, 44]];
const ALIGN = [null, [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50]];

const EXP = [], LOG = [];
for (let i = 0, x = 1; i < 255; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x > 255) x ^= 0x11d; }
const mul = (a, b) => (a && b ? EXP[(LOG[a] + LOG[b]) % 255] : 0);

function correction(data, size) {
  let poly = [1];
  for (let i = 0; i < size; i++) {
    const next = Array(poly.length + 1).fill(0);
    poly.forEach((c, j) => { next[j] ^= c; next[j + 1] ^= mul(c, EXP[i]); });
    poly = next;
  }
  const rest = [...data, ...Array(size).fill(0)];
  for (let i = 0; i < data.length; i++) {
    const factor = rest[i];
    poly.forEach((c, j) => { rest[i + j] ^= mul(c, factor); });
  }
  return rest.slice(data.length);
}

function codewords(bytes, version) {
  const [ecc, b1, d1, b2, d2] = BLOCKS[version];
  const capacity = b1 * d1 + b2 * d2;
  let bits = '0100' + bytes.length.toString(2).padStart(version < 10 ? 8 : 16, '0');
  for (const b of bytes) bits += b.toString(2).padStart(8, '0');
  bits += '0'.repeat(Math.min(4, capacity * 8 - bits.length));
  bits += '0'.repeat((8 - (bits.length % 8)) % 8);
  const data = bits.match(/.{8}/g).map((b) => parseInt(b, 2));
  for (let pad = 0; data.length < capacity; pad ^= 1) data.push(pad ? 0x11 : 0xec);

  const blocks = [];
  for (let i = 0, at = 0; i < b1 + b2; i++) {
    const size = i < b1 ? d1 : d2;
    blocks.push(data.slice(at, at += size));
  }
  const checks = blocks.map((b) => correction(b, ecc));
  const out = [];
  for (let i = 0; i < Math.max(d1, d2); i++) for (const b of blocks) if (i < b.length) out.push(b[i]);
  for (let i = 0; i < ecc; i++) for (const c of checks) out.push(c[i]);
  return out;
}

const bch = (value, poly, size) => {
  let rest = value << size;
  for (let i = 31 - Math.clz32(rest); i >= size; i = 31 - Math.clz32(rest)) rest ^= poly << (i - size);
  return (value << size) | rest;
};
const MASKS = [(r, c) => (r + c) % 2, (r) => r % 2, (r, c) => c % 3, (r, c) => (r + c) % 3, (r, c) => ((r >> 1) + Math.floor(c / 3)) % 2,
  (r, c) => ((r * c) % 2) + ((r * c) % 3), (r, c) => (((r * c) % 2) + ((r * c) % 3)) % 2, (r, c) => (((r + c) % 2) + ((r * c) % 3)) % 2];

function penalty(m) {
  const n = m.length;
  let score = 0, dark = 0;
  for (let a = 0; a < n; a++) for (const at of [(b) => m[a][b], (b) => m[b][a]]) {
    let run = 1, line = '';
    for (let b = 0; b < n; b++) {
      line += at(b);
      if (b && at(b) === at(b - 1)) { run++; if (run === 5) score += 3; else if (run > 5) score++; } else run = 1;
    }
    score += 40 * (line.match(/(?=10111010000|00001011101)/g) ?? []).length;
  }
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
    dark += m[r][c];
    if (r && c && m[r][c] === m[r - 1][c] && m[r][c] === m[r][c - 1] && m[r][c] === m[r - 1][c - 1]) score += 3;
  }
  return score + 10 * Math.floor(Math.abs((dark * 100) / (n * n) - 50) / 5);
}

/* Matriz de 0 e 1, sem a margem. */
export function qrMatrix(text) {
  const bytes = new TextEncoder().encode(text);
  const version = BLOCKS.findIndex((b, v) => b && bytes.length + (v < 10 ? 2 : 3) <= b[1] * b[2] + b[3] * b[4]);
  if (version < 0) throw new RangeError('Texto longo demais para o QR Code');
  const n = version * 4 + 17;
  const base = Array.from({ length: n }, () => Array(n).fill(null));
  const put = (r, c, v) => { if (r >= 0 && c >= 0 && r < n && c < n) base[r][c] = v ? 1 : 0; };

  for (const [r0, c0] of [[0, 0], [0, n - 7], [n - 7, 0]])
    for (let r = -1; r < 8; r++) for (let c = -1; c < 8; c++) {
      const ring = Math.max(Math.abs(r - 3), Math.abs(c - 3));
      put(r0 + r, c0 + c, ring !== 2 && ring < 4);
    }
  for (const r0 of ALIGN[version]) for (const c0 of ALIGN[version]) {
    if (base[r0][c0] !== null) continue;
    for (let r = -2; r < 3; r++) for (let c = -2; c < 3; c++) put(r0 + r, c0 + c, Math.max(Math.abs(r), Math.abs(c)) !== 1);
  }
  for (let i = 8; i < n - 8; i++) { base[6][i] ??= 1 - (i % 2); base[i][6] ??= 1 - (i % 2); }
  const format = (m, mask) => {
    const bits = bch(mask, 0x537, 10) ^ 0x5412; // correção M = 00
    for (let i = 0; i < 15; i++) {
      const bit = (bits >> i) & 1;
      if (i < 6) m[i][8] = bit; else if (i < 8) m[i + 1][8] = bit; else m[n - 15 + i][8] = bit;
      if (i < 8) m[8][n - 1 - i] = bit; else if (i === 8) m[8][7] = bit; else m[8][14 - i] = bit;
    }
    m[n - 8][8] = 1;
  };
  format(base, 0);
  if (version > 6) {
    const bits = bch(version, 0x1f25, 12);
    for (let i = 0; i < 18; i++) {
      const a = Math.floor(i / 3), b = n - 11 + (i % 3), bit = (bits >> i) & 1;
      base[a][b] = bit; base[b][a] = bit;
    }
  }

  const bits = codewords(bytes, version).map((b) => b.toString(2).padStart(8, '0')).join('');
  const path = [];
  for (let right = n - 1, up = true; right > 0; right -= 2, up = !up) {
    if (right === 6) right--;
    for (let i = 0; i < n; i++) for (const c of [right, right - 1]) {
      const r = up ? n - 1 - i : i;
      if (base[r][c] === null) path.push([r, c]);
    }
  }
  let best, lowest = Infinity;
  MASKS.forEach((rule, mask) => {
    const m = base.map((row) => [...row]);
    path.forEach(([r, c], i) => { m[r][c] = Number(bits[i] ?? 0) ^ (rule(r, c) === 0 ? 1 : 0); });
    format(m, mask);
    const score = penalty(m);
    if (score < lowest) { lowest = score; best = m; }
  });
  return best;
}

export function qrSvg(text, label = 'QR Code') {
  const m = qrMatrix(text), size = m.length + 8;
  const path = m.flatMap((row, r) => row.map((v, c) => (v ? `M${c + 4} ${r + 4}h1v1h-1z` : ''))).join('');
  return `<svg class="qr" viewBox="0 0 ${size} ${size}" role="img" aria-label="${label}" shape-rendering="crispEdges"><path fill="#fff" d="M0 0h${size}v${size}H0z"/><path fill="#14110f" d="${path}"/></svg>`;
}
