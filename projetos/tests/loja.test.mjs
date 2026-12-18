import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { CATEGORIES, PRODUCTS } from '../celulares-e-cia/js/products.js';
import * as loja from '../celulares-e-cia/js/core.js';

const find = (q) => loja.search(PRODUCTS, q, CATEGORIES);
const product = (id) => PRODUCTS.find((p) => p.id === id);
const line = (price, qty, cat = 'consoles') => ({ product: { price, cat }, qty });

test('catálogo: ids únicos, categorias válidas e imagens existentes', () => {
  assert.equal(new Set(PRODUCTS.map((p) => p.id)).size, PRODUCTS.length);
  for (const p of PRODUCTS) {
    assert.ok(CATEGORIES[p.cat], p.id);
    assert.ok(p.price > 0, p.id);
    for (const i of p.images) assert.ok(existsSync(new URL(`../celulares-e-cia/images/${i.includes('.') ? i : `${i}.webp`}`, import.meta.url)), `${p.id}: ${i}`);
  }
});

test('busca ignora acentos, aceita erro de digitação e exige todas as palavras', () => {
  assert.ok(find('memoria').length);
  assert.deepEqual(find('memória').map((p) => p.id), find('memoria').map((p) => p.id));
  assert.ok(find('ryzne').some((p) => p.name.includes('Ryzen')));
  assert.ok(find('iphnoe').some((p) => p.name.includes('iPhone')));
  assert.ok(find('rtx 3090').every((p) => /3090/.test(JSON.stringify(p))));
  assert.equal(find('xyzxyz').length, 0);
  assert.equal(find('   ').length, PRODUCTS.length);
});

test('distância de edição', () => {
  assert.equal(loja.editDistance('casa', 'casa', 2), 0);
  assert.equal(loja.editDistance('casa', 'caas', 2), 1);
  assert.equal(loja.editDistance('casa', 'cama', 2), 1);
  assert.ok(loja.editDistance('casa', 'telefone', 2) > 2);
});

test('filtros se combinam e cada contagem ignora o próprio filtro', () => {
  const all = loja.browse(PRODUCTS, {}, CATEGORIES);
  assert.equal(all.items.length, PRODUCTS.length);
  const sony = loja.browse(PRODUCTS, { cat: 'consoles', brands: ['Sony'], max: 5000, sort: 'menor' }, CATEGORIES);
  assert.ok(sony.items.length);
  assert.ok(sony.items.every((p, i, a) => p.cat === 'consoles' && p.brand === 'Sony' && p.price <= 5000 && (!i || a[i - 1].price <= p.price)));
  assert.equal(sony.brands.Sony, sony.items.length);
  assert.ok(Object.keys(sony.brands).length > 1, 'outras marcas continuam contadas');
});

test('leve 3, pague 2: o mais barato de cada trio sai de graça', () => {
  assert.equal(loja.controllerPromo([line(400, 2, 'controles')]), 0);
  assert.equal(loja.controllerPromo([line(400, 2, 'controles'), line(300, 1, 'controles')]), 300);
  assert.equal(loja.controllerPromo([line(100, 7, 'controles'), line(1, 9)]), 200);
});

test('totais com cupom, Pix e frete', () => {
  assert.deepEqual([loja.totals([line(100, 1)]).total, loja.totals([line(100, 1)]).missing], [129.9, 400]);
  const t = loja.totals([line(1000, 1)], 'TIMTIM10', 'pix');
  assert.deepEqual([t.coupon, t.pix, t.shipping, t.total], [100, 45, 0, 855]);
  assert.equal(loja.totals([line(1000, 1)], 'constructor').code, '');
  assert.equal(loja.totals([]).total, 0);
});

test('comparador marca as linhas iguais', () => {
  const rows = loja.compareRows([{ brand: 'A', specs: { Cor: 'Azul', Peso: '1' } }, { brand: 'A', specs: { Cor: 'Preto' } }]);
  assert.deepEqual(rows.map((r) => [r.label, r.same]), [['Marca', true], ['Cor', false], ['Peso', false]]);
});

test('acompanhamento do pedido avança com o tempo', () => {
  const now = Date.now();
  assert.deepEqual([0, 1, 5, 12, 60].map((m) => loja.orderStep(now - m * 60000, now)), [0, 1, 2, 3, 4]);
});

test('monte seu PC: a sugestão do site é compatível e completa', () => {
  const ids = { cpu: 'ryzen-7-5800x', mobo: 'placa-mae-b550', ram: 'memoria-ddr4-32', gpu: 'rtx-3090-msi-gaming-x-trio', ssd: 'ssd-nvme-1tb', cooler: 'water-cooler-360', psu: 'fonte-1000w', case: 'gabinete-vidro' };
  const build = Object.fromEntries(Object.entries(ids).map(([k, id]) => [k, product(id)]));
  Object.entries(build).forEach(([k, p]) => assert.equal(p?.part, k, ids[k]));
  const r = loja.checkBuild(build);
  assert.ok(r.ok);
  assert.deepEqual([r.issues, r.missing], [[], []]);
});

test('monte seu PC: aponta soquete, memória e fonte errados', () => {
  const cpu = { price: 1, fit: { socket: 'AM4', watts: 105 } };
  const r = loja.checkBuild({ cpu, mobo: { price: 1, fit: { socket: 'LGA1700', ram: 'DDR5' } }, ram: { price: 1, fit: { ram: 'DDR4' } }, gpu: { price: 1, fit: { watts: 350 } }, psu: { price: 1, fit: { supplies: 500 } } });
  assert.equal(r.issues.filter((i) => i.level === 'erro').length, 3);
  assert.ok(!r.ok);
  assert.equal(r.watts, 555);
  assert.equal(loja.checkBuild({}).total, 0);
});
