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
  (skip === 'cond' || !f.cond || (f.cond === 'seminovo') === Boolean(p.cond)) &&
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
  const conds = found.filter((p) => matches(p, filters, 'cond')).reduce((m, p) => ({ ...m, [p.cond ? 'seminovo' : 'novo']: (m[p.cond ? 'seminovo' : 'novo'] || 0) + 1 }), {});
  return { items, cats: count('cat', 'cat'), brands: count('brands', 'brand'), conds };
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

/* Para que resolução a placa de vídeo serve, pela nota de desempenho (GTX 1080 Ti = 100). */
export const GAMING = [[160, '4K'], [100, '1440p no alto'], [60, '1080p no alto'], [0, '1080p no médio']];
export const gamingFor = (score) => (score ? GAMING.find(([min]) => score >= min)[1] : '');

/* Montagens prontas. Os testes conferem que cada uma passa sem erro nem aviso. */
export const PRESETS = {
  entrada: { name: 'Entrada', text: 'Ryzen 5 5600G e RX 6600 XT para 1080p.', parts: { cpu: 'ryzen-5-5600g', mobo: 'msi-x470-gaming-plus-max', ram: 'ddr4-corsair-16', gpu: 'rx-6600-xt-asus-dual', ssd: 'ssd-samsung-970-evo-plus', psu: 'fonte-bequiet-l8-530', case: 'lian-li-o11-dynamic' } },
  equilibrada: { name: 'Equilibrada', text: 'Ryzen 7 7800X3D e RTX 4070 para 1440p.', parts: { cpu: 'ryzen-7-7800x3d', mobo: 'placa-mae-b650', ram: 'ddr5-corsair-vengeance-rgb', gpu: 'rtx-4070-gigabyte-aero', ssd: 'ssd-crucial-p3-plus-2tb', cooler: 'bequiet-dark-rock-top-flow', psu: 'fonte-corsair-hx620', case: 'lian-li-o11-dynamic' } },
  topo: { name: 'Topo', text: 'Ryzen 9 9950X e RTX 4090 para 4K.', parts: { cpu: 'ryzen-9-9950x', mobo: 'placa-mae-b650', ram: 'ddr5-corsair-vengeance-rgb', gpu: 'rtx-4090-asus-strix', ssd: 'ssd-crucial-p3-plus-2tb', cooler: 'corsair-h100i', psu: 'fonte-kolink-continuum-1200', case: 'cm-cosmos-c700p' } }
};

/* Confere as peças escolhidas: { cpu: produto, gpu: produto, ... } */
export function checkBuild(build) {
  const fit = (part) => build[part]?.fit;
  const issues = [];
  const add = (level, parts, text) => issues.push({ level, parts, text });
  const [cpu, mobo, ram, gpu, cooler, psu, box] = ['cpu', 'mobo', 'ram', 'gpu', 'cooler', 'psu', 'case'].map(fit);

  if (cpu && mobo && cpu.socket !== mobo.socket) add('erro', ['cpu', 'mobo'], `O processador usa soquete ${cpu.socket} e a placa-mãe é ${mobo.socket}.`);
  if (ram && mobo && ram.ram !== mobo.ram) add('erro', ['ram', 'mobo'], `A placa-mãe aceita ${mobo.ram} e a memória é ${ram.ram}.`);
  if (mobo?.form && box?.forms && !box.forms.includes(mobo.form)) add('erro', ['mobo', 'case'], `A placa-mãe é ${mobo.form} e o gabinete aceita só ${box.forms.join(', ')}.`);
  if (gpu?.length && box?.gpuMax && gpu.length > box.gpuMax) add('erro', ['gpu', 'case'], `A placa de vídeo tem ${gpu.length} mm e cabem ${box.gpuMax} mm no gabinete.`);
  if (cooler?.sockets && cpu && !cooler.sockets.includes(cpu.socket)) add('erro', ['cooler', 'cpu'], `A refrigeração não tem suporte para o soquete ${cpu.socket}.`);
  if (cooler?.radiator && box && cooler.radiator > (box.radiator || 0)) add('erro', ['cooler', 'case'], `O radiador de ${cooler.radiator} mm não cabe no gabinete${box.radiator ? `, que aceita até ${box.radiator} mm` : ''}.`);
  if (cooler?.tdp && cpu?.watts && cooler.tdp < cpu.watts) add('aviso', ['cooler', 'cpu'], `A refrigeração dá conta de ${cooler.tdp} W e o processador chega a ${cpu.watts} W. Ele vai esquentar e perder velocidade.`);

  const draw = (cpu?.watts || 0) + (gpu?.watts || 0);
  const watts = draw ? draw + REST_WATTS : 0;
  const recommended = Math.ceil((watts * HEADROOM) / 50) * 50;
  if (psu && watts) {
    if (psu.supplies < watts) add('erro', ['psu'], `A fonte entrega ${psu.supplies} W e o consumo estimado é ${watts} W.`);
    else if (psu.supplies < recommended) add('aviso', ['psu'], `A fonte atende, mas com pouca folga. O ideal é ${recommended} W.`);
  }
  if (cpu && !cpu.boxedCooler && !build.cooler) add('aviso', ['cooler'], 'Este processador não vem com cooler. Escolha uma refrigeração.');
  if (gpu?.loop) add('aviso', ['gpu'], 'Esta placa de vídeo precisa de um circuito de água próprio. O water cooler do processador não serve para ela.');

  // Sem placa de vídeo só funciona se o processador tiver vídeo integrado
  const optional = [cpu?.igpu && 'gpu', cpu?.boxedCooler && 'cooler'].filter(Boolean);
  if (cpu && !cpu.igpu && !build.gpu && Object.keys(build).length > 1) add('aviso', ['gpu', 'cpu'], 'Este processador não tem vídeo integrado. Sem placa de vídeo, o PC não mostra imagem.');
  const chosen = Object.keys(PARTS).filter((k) => build[k]);
  const missing = Object.keys(PARTS).filter((k) => !build[k] && !optional.includes(k));
  const total = chosen.reduce((t, k) => t + build[k].price, 0);
  const gaming = gpu ? gamingFor(gpu.score) : cpu?.igpu ? 'Jogos leves, vídeo integrado' : '';
  return { issues, watts, recommended, missing, total, gaming, ok: !issues.some((i) => i.level === 'erro') };
}
