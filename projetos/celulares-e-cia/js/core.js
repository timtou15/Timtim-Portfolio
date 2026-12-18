/* Regras da loja em funções puras: recebem dados, devolvem dados. Testadas em tests/loja.test.mjs. */

export const MAX_QTY = 10;
export const FREE_SHIPPING = 500;
export const SHIPPING = 29.9;
export const PIX_RATE = 0.05;
export const COUPONS = {
  TIMTIM10: { label: '10% de desconto', rate: 0.1 },
  BEMVINDO5: { label: '5% de desconto', rate: 0.05 }
};
export const STEPS = [['Pedido recebido', 0], ['Pagamento aprovado', 1], ['Em separação', 3], ['Enviado', 10], ['Entregue', 30]];

const round = (n) => Math.round(n * 100) / 100;
export const normalize = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

/* ---------- Busca ---------- */

/* Distância de edição com limite: para de calcular assim que passa dele. */
export function editDistance(a, b, limit) {
  if (Math.abs(a.length - b.length) > limit) return limit + 1;
  let previous = Array.from({ length: b.length + 1 }, (_, i) => i);
  let older = [];
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      row[j] = Math.min(previous[j] + 1, row[j - 1] + 1, previous[j - 1] + cost);
      // Letras trocadas de lugar contam como um erro só
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) row[j] = Math.min(row[j], older[j - 2] + 1);
    }
    if (Math.min(...row) > limit) return limit + 1;
    older = previous;
    previous = row;
  }
  return previous[b.length];
}

/* Nota de uma palavra buscada: nome vale mais que ficha técnica, e erro de digitação vale menos. */
function wordScore(word, name, rest) {
  if (name.some((w) => w === word)) return 10;
  if (name.some((w) => w.startsWith(word))) return 7;
  if (rest.some((w) => w === word)) return 4;
  if (rest.some((w) => w.startsWith(word))) return 3;
  const limit = word.length >= 8 ? 2 : word.length >= 4 ? 1 : 0;
  // Compara também com o começo da palavra, para aceitar erro antes de terminar de digitar
  if (limit && /^[a-z]+$/.test(word) && name.some((w) => w.length >= 4 && Math.min(editDistance(word, w, limit), editDistance(word, w.slice(0, word.length), limit)) <= limit)) return 2;
  return 0;
}
const tokens = (s) => normalize(s).split(/[^a-z0-9]+/).filter(Boolean);

export function search(products, query, categories = {}) {
  const words = tokens(query);
  if (!words.length) return products;
  return products
    .map((p, order) => {
      const name = tokens(p.name);
      const rest = tokens([p.brand, p.tag, categories[p.cat] || '', ...Object.entries(p.specs).flat()].join(' '));
      const scores = words.map((w) => wordScore(w, name, rest));
      return { p, order, score: scores.includes(0) ? 0 : scores.reduce((a, b) => a + b, 0) };
    })
    .filter((x) => x.score)
    .sort((a, b) => b.score - a.score || a.order - b.order)
    .map((x) => x.p);
}

/* ---------- Catálogo ---------- */

const matches = (p, f, skip) =>
  (skip === 'cat' || !f.cat || p.cat === f.cat) &&
  (skip === 'brands' || !f.brands?.length || f.brands.includes(p.brand)) &&
  p.price >= (f.min || 0) && p.price <= (f.max || Infinity);

const SORTS = {
  menor: (a, b) => a.price - b.price,
  maior: (a, b) => b.price - a.price,
  nome: (a, b) => a.name.localeCompare(b.name, 'pt-BR')
};

/* Filtra e conta. Cada contagem ignora o próprio filtro, para mostrar o que sobraria ao trocar de opção. */
export function browse(products, filters, categories) {
  const found = search(products, filters.q || '', categories);
  const count = (key, field) => found.filter((p) => matches(p, filters, key))
    .reduce((m, p) => ({ ...m, [p[field]]: (m[p[field]] || 0) + 1 }), {});
  const items = found.filter((p) => matches(p, filters));
  if (SORTS[filters.sort]) items.sort(SORTS[filters.sort]);
  return { items, cats: count('cat', 'cat'), brands: count('brands', 'brand') };
}

/* Linhas do comparador, com aviso de quais valores são iguais em todos os produtos. */
export function compareRows(products) {
  const keys = [...new Set(products.flatMap((p) => Object.keys(p.specs)))];
  return [['Marca', (p) => p.brand], ...keys.map((k) => [k, (p) => p.specs[k]])].map(([label, get]) => {
    const values = products.map((p) => get(p) ?? '');
    return { label, values, same: values.every((v) => v === values[0]) };
  });
}

/* ---------- Carrinho ---------- */

/* Leve 3 controles, pague 2: a cada três, o mais barato sai de graça. */
export function controllerPromo(lines) {
  return lines.filter((l) => l.product.cat === 'controles')
    .flatMap((l) => Array(l.qty).fill(l.product.price))
    .sort((a, b) => b - a)
    .filter((_, i) => i % 3 === 2)
    .reduce((t, p) => t + p, 0);
}

export function totals(lines, code = '', payment = '') {
  const subtotal = lines.reduce((t, l) => t + l.product.price * l.qty, 0);
  const promo = controllerPromo(lines);
  const valid = Object.hasOwn(COUPONS, code) ? code : '';
  const coupon = valid ? round((subtotal - promo) * COUPONS[valid].rate) : 0;
  const goods = round(subtotal - promo - coupon);
  const pix = payment === 'pix' ? round(goods * PIX_RATE) : 0;
  const shipping = !lines.length || goods >= FREE_SHIPPING ? 0 : SHIPPING;
  return { lines, subtotal, promo, code: valid, coupon, pix, shipping, missing: shipping ? round(FREE_SHIPPING - goods) : 0, total: round(goods - pix + shipping) };
}

export function orderStep(date, now = Date.now()) {
  const minutes = (now - new Date(date)) / 60000;
  return STEPS.reduce((at, [, m], i) => (minutes >= m ? i : at), 0);
}

/* ---------- Monte seu PC ---------- */

export const PARTS = {
  cpu: 'Processador', mobo: 'Placa-mãe', ram: 'Memória', gpu: 'Placa de vídeo',
  ssd: 'Armazenamento', cooler: 'Refrigeração', psu: 'Fonte', case: 'Gabinete'
};
const REST_WATTS = 100; // placa-mãe, memória, discos e ventoinhas
const HEADROOM = 1.3;

/* Confere as peças escolhidas: { cpu: produto, gpu: produto, ... } */
export function checkBuild(build) {
  const fit = (part) => build[part]?.fit;
  const issues = [];
  const add = (level, parts, text) => issues.push({ level, parts, text });

  if (fit('cpu') && fit('mobo') && fit('cpu').socket !== fit('mobo').socket) {
    add('erro', ['cpu', 'mobo'], `O processador usa soquete ${fit('cpu').socket} e a placa-mãe é ${fit('mobo').socket}.`);
  }
  if (fit('ram') && fit('mobo') && fit('ram').ram !== fit('mobo').ram) {
    add('erro', ['ram', 'mobo'], `A placa-mãe aceita ${fit('mobo').ram} e a memória é ${fit('ram').ram}.`);
  }
  const draw = (fit('cpu')?.watts || 0) + (fit('gpu')?.watts || 0);
  const watts = draw ? draw + REST_WATTS : 0;
  const recommended = Math.ceil((watts * HEADROOM) / 50) * 50;
  if (fit('psu') && watts) {
    if (fit('psu').supplies < watts) add('erro', ['psu'], `A fonte entrega ${fit('psu').supplies} W e o consumo estimado é ${watts} W.`);
    else if (fit('psu').supplies < recommended) add('aviso', ['psu'], `A fonte atende, mas com pouca folga. O ideal é ${recommended} W.`);
  }
  if (fit('cpu') && !fit('cpu').boxedCooler && !build.cooler) add('aviso', ['cooler'], 'Este processador não vem com cooler. Escolha uma refrigeração.');
  if (fit('gpu')?.loop) add('aviso', ['gpu'], 'Esta placa de vídeo precisa de um circuito de água próprio. O water cooler do processador não serve para ela.');

  const chosen = Object.keys(PARTS).filter((k) => build[k]);
  const missing = Object.keys(PARTS).filter((k) => !build[k]);
  const total = chosen.reduce((t, k) => t + build[k].price, 0);
  return { issues, watts, recommended, missing, total, ok: !issues.some((i) => i.level === 'erro') };
}
