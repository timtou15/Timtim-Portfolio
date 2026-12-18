/* Regras do pet shop em funções puras. Horários são minutos desde a meia-noite; datas são 'AAAA-MM-DD'.
   Testadas em tests/pet.test.mjs. */

export const OPEN = 10 * 60;
export const CLOSE = 18 * 60;
export const STEP = 30;
export const MAX_DAYS = 60;
export const COMBO_RATE = 0.1;

export const SIZES = {
  pequeno: { name: 'Pequeno', range: 'até 10 kg' },
  medio: { name: 'Médio', range: '10 a 25 kg' },
  grande: { name: 'Grande', range: 'mais de 25 kg' }
};
export const GROUPS = { higiene: 'Banho e beleza', saude: 'Saúde', extras: 'Extras' };
const flat = (n) => ({ pequeno: n, medio: n, grande: n });
export const SERVICES = [
  { id: 'banho', group: 'higiene', name: 'Banho', minutes: 60, img: 'dog-bath.webp', photo: 'cat-shower.webp',
    short: 'Seu pet mais limpo do que no dia em que vocês se conheceram.',
    includes: ['Xampu adequado à pele e à pelagem', 'Secagem e escovação', 'Limpeza das orelhas'],
    price: { pequeno: 50, medio: 70, grande: 95 } },
  { id: 'tosa', group: 'higiene', name: 'Tosa', minutes: 60, img: 'dog-grooming.webp', photo: 'grooming.webp',
    short: 'Um visual nunca visto antes, do básico ao caprichado.',
    includes: ['Tosa higiênica ou completa', 'Escovação antes e depois', 'Acabamento na tesoura'],
    price: { pequeno: 65, medio: 85, grande: 120 } },
  { id: 'hidratacao', group: 'higiene', name: 'Hidratação', minutes: 30, img: 'hidratacao.svg', photo: 'hidratacao.svg',
    short: 'Máscara para pelo ressecado. Ele não liga, mas você vai ligar.',
    includes: ['Máscara com enxágue', 'Desembaraço dos nós', 'Indicada depois do banho'],
    price: { pequeno: 40, medio: 55, grande: 75 } },
  { id: 'corte-unhas', group: 'higiene', name: 'Corte de unhas', minutes: 30, img: 'corte-unhas.svg', photo: 'corte-unhas.svg',
    short: 'Seu sofá agradece.',
    includes: ['Corte no comprimento seguro', 'Lixamento das pontas', 'Pausa para quem é medroso'],
    price: { pequeno: 25, medio: 25, grande: 30 } },
  { id: 'escovacao-dental', group: 'higiene', name: 'Escovação dental', minutes: 30, img: 'escovacao-dental.svg', photo: 'escovacao-dental.svg',
    short: 'Para as lambidas ficarem mais agradáveis.',
    includes: ['Pasta própria para pets', 'Escova descartável', 'Dicas para fazer em casa'],
    price: { pequeno: 35, medio: 35, grande: 45 } },
  { id: 'veterinario', group: 'saude', name: 'Veterinário', minutes: 60, img: 'veterinarian-illustration.webp', photo: 'veterinarian.webp',
    short: 'Consulta de rotina e orientação para o dia a dia.',
    includes: ['Avaliação geral', 'Revisão da carteira de vacinação', 'Orientação de alimentação'], price: flat(140) },
  { id: 'vacina', group: 'saude', name: 'Vacina', minutes: 30, img: 'vacina.svg', photo: 'vacina.svg',
    short: 'Uma picadinha, um petisco e pronto.',
    includes: ['Aplicação de uma dose', 'Anotação na carteira', 'Petisco de consolação'], price: flat(90) },
  { id: 'adestramento', group: 'extras', name: 'Adestramento', minutes: 60, img: 'adestramento.svg', photo: 'adestramento.svg',
    short: 'Senta, fica e, com sorte, devolve o chinelo.',
    includes: ['Aula individual', 'Comandos básicos', 'Exercícios para a semana'], price: flat(110) },
  { id: 'taxidog', group: 'extras', name: 'TaxiDog', minutes: 0, addon: true, img: 'taxidog-illustration.webp', photo: 'taxidog.webp',
    short: 'Buscamos e levamos seu pet de volta, com cinto e tudo.',
    includes: ['Ida e volta na região', 'Cinto de segurança para pets', 'Acompanha outro serviço'],
    price: { pequeno: 30, medio: 30, grande: 40 } }
];
export const service = (id) => SERVICES.find((s) => s.id === id);
export const names = (ids) => ids.map((i) => service(i).name).join(' + ');

/* ---------- Datas ---------- */
const pad = (n) => String(n).padStart(2, '0');
export const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const parse = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
export const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return iso(d); };
export const clock = (min) => `${Math.floor(min / 60)}h${min % 60 ? pad(min % 60) : ''}`;
export const longDate = (s) => parse(s).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
export const monday = (s) => addDays(s, -((parse(s).getDay() + 6) % 7));
export const minutesOf = (d) => d.getHours() * 60 + d.getMinutes();

/* Semanas do mês, de domingo a sábado, com null fora do mês */
export function monthGrid(year, month) {
  const days = new Date(year, month + 1, 0).getDate();
  const cells = [...Array(new Date(year, month, 1).getDay()).fill(null),
    ...Array.from({ length: days }, (_, i) => iso(new Date(year, month, i + 1)))];
  while (cells.length % 7) cells.push(null);
  return Array.from({ length: cells.length / 7 }, (_, i) => cells.slice(i * 7, i * 7 + 7));
}

/* ---------- Preço e duração ---------- */
export const duration = (ids) => ids.reduce((t, id) => t + service(id).minutes, 0);
export const durationText = (min) => (min < 60 ? `${min} min` : clock(min));

/* Banho e tosa na mesma visita têm 10% de desconto sobre os dois */
export function quote(ids, size) {
  const subtotal = ids.reduce((t, id) => t + service(id).price[size], 0);
  const combo = ids.includes('banho') && ids.includes('tosa');
  const discount = combo ? Math.round((service('banho').price[size] + service('tosa').price[size]) * COMBO_RATE * 100) / 100 : 0;
  return { subtotal, discount, total: subtotal - discount };
}

/* Agendamentos da primeira versão do site guardavam a hora cheia em "hour" */
export function upgrade(b) {
  if (Number.isInteger(b.start)) return b;
  const { hour, ...rest } = b;
  return { ...rest, start: hour * 60 };
}
export const endOf = (b) => b.start + Math.max(STEP, duration(b.services));

/* ---------- Agenda ---------- */
export const isClosed = (date) => parse(date).getDay() === 0;
const clashes = (list, date, start, end, ignore) =>
  list.some((b) => b.id !== ignore && b.date === date && b.start < end && endOf(b) > start);

/* Dá para pôr um atendimento deste tamanho aqui? */
export function fits(list, date, start, minutes, { ignore, now } = {}) {
  const end = start + Math.max(STEP, minutes);
  if (isClosed(date) || start < OPEN || end > CLOSE) return false;
  if (now && (date < iso(now) || (date === iso(now) && start <= minutesOf(now)))) return false;
  return !clashes(list, date, start, end, ignore);
}
export function slots(list, date, minutes, options) {
  const all = [];
  for (let start = OPEN; start < CLOSE; start += STEP) all.push({ start, free: fits(list, date, start, minutes, options) });
  return all;
}
/* 'fora' (antes de hoje ou longe demais), 'fechado', 'lotado' ou 'livre' */
export function dayStatus(list, date, minutes, { now, ignore }) {
  const today = iso(now);
  if (date < today || date > addDays(today, MAX_DAYS)) return 'fora';
  if (isClosed(date)) return 'fechado';
  return slots(list, date, minutes, { now, ignore }).some((s) => s.free) ? 'livre' : 'lotado';
}

export function openNow(now) {
  const today = iso(now);
  const minutes = minutesOf(now);
  if (!isClosed(today) && minutes >= OPEN && minutes < CLOSE) return { open: true, text: `Aberto agora, até as ${clock(CLOSE)}` };
  let next = minutes >= OPEN ? addDays(today, 1) : today;
  if (isClosed(next)) next = addDays(next, 1);
  const label = next === today ? 'hoje' : parse(next).toLocaleDateString('pt-BR', { weekday: 'long' });
  return { open: false, text: `Fechado agora. Abre ${label} às ${clock(OPEN)}` };
}

export function ics(b, now) {
  const stamp = (date, min) => `${date.replaceAll('-', '')}T${pad(Math.floor(min / 60))}${pad(min % 60)}00`;
  const text = (s) => s.replace(/[\\;,]/g, '\\$&').replace(/\r?\n/g, ' ');
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Pet Shop Mania//Demo//PT', 'BEGIN:VEVENT',
    `UID:${b.id}@petshopmania.example`, `DTSTAMP:${stamp(iso(now), minutesOf(now))}`,
    `DTSTART:${stamp(b.date, b.start)}`, `DTEND:${stamp(b.date, endOf(b))}`,
    `SUMMARY:${text(`${b.pet}: ${names(b.services)}`)}`, 'LOCATION:Pet Shop Mania', 'END:VEVENT', 'END:VCALENDAR', ''].join('\r\n');
}

/* ---------- Pets ---------- */
export function vaccineStatus(next, today) {
  if (!next) return { level: 'ok', text: 'Dose única' };
  const days = Math.round((parse(next) - parse(today)) / 86400000);
  const ago = (n) => (n === 1 ? '1 dia' : `${n} dias`);
  if (days < 0) return { level: 'late', text: `Atrasada há ${ago(-days)}` };
  if (days === 0) return { level: 'soon', text: 'Vence hoje' };
  if (days <= 30) return { level: 'soon', text: `Vence em ${ago(days)}` };
  return { level: 'ok', text: 'Em dia' };
}

/* ---------- Painel da equipe ---------- */

/* Semana de exemplo: a mesma segunda-feira sempre gera os mesmos atendimentos */
export function sampleWeek(start) {
  let seed = Number(start.replaceAll('-', '')) % 2147483647;
  const random = (n) => { seed = (seed * 48271) % 2147483647; return seed % n; };
  const pets = ['Thor', 'Mel', 'Luna', 'Bob', 'Nina', 'Simba', 'Pipoca', 'Amora', 'Fred', 'Jujuba', 'Paçoca', 'Frajola'];
  const combos = [['banho'], ['banho', 'tosa'], ['tosa'], ['veterinario'], ['vacina'], ['corte-unhas'], ['banho', 'hidratacao'], ['adestramento'], ['escovacao-dental']];
  const sizes = Object.keys(SIZES);
  const list = [];
  for (let day = 0; day < 6; day++) {
    let at = OPEN + random(3) * STEP;
    while (at < CLOSE) {
      const services = combos[random(combos.length)];
      if (at + duration(services) > CLOSE) break;
      const porte = sizes[random(3)];
      list.push({ id: `exemplo-${start}-${list.length}`, sample: true, date: addDays(start, day), start: at, pet: pets[random(pets.length)], porte, services, total: quote(services, porte).total });
      at += duration(services) + random(4) * STEP;
    }
  }
  return list;
}

/* Junta os atendimentos reais do visitante aos de exemplo, aplicando as mudanças feitas no painel.
   Em caso de conflito, quem sai é o exemplo. */
export function boardWeek(start, real, moves = {}) {
  const end = addDays(start, 5);
  const inside = (b) => b.date >= start && b.date <= end;
  const list = real.filter(inside);
  for (const b of sampleWeek(start)) {
    const moved = { ...b, ...moves[b.id] };
    if (!clashes(list, moved.date, moved.start, endOf(moved))) list.push(moved);
  }
  return list.sort((a, b) => a.date.localeCompare(b.date) || a.start - b.start);
}

export function stats(list, start) {
  const revenue = list.reduce((t, b) => t + b.total, 0);
  const minutes = list.reduce((t, b) => t + endOf(b) - b.start, 0);
  const days = Array.from({ length: 6 }, (_, i) => {
    const date = addDays(start, i);
    const own = list.filter((b) => b.date === date);
    return { date, count: own.length, revenue: own.reduce((t, b) => t + b.total, 0) };
  });
  const services = SERVICES.map((s) => ({ name: s.name, count: list.filter((b) => b.services.includes(s.id)).length }))
    .filter((s) => s.count).sort((a, b) => b.count - a.count);
  return { count: list.length, revenue, ticket: list.length ? revenue / list.length : 0, occupancy: minutes / (6 * (CLOSE - OPEN)), days, services };
}
