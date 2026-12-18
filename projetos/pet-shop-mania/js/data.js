/* Serviços, preços, regras de horário e armazenamento local. */
window.Pet = (function () {
  const SIZES = {
    pequeno: { name: 'Pequeno', range: 'até 10 kg' },
    medio: { name: 'Médio', range: '10 a 25 kg' },
    grande: { name: 'Grande', range: 'mais de 25 kg' }
  };
  const SERVICES = [
    { id: 'banho', name: 'Banho', minutes: 60, img: 'dog-bath', photo: 'cat-shower',
      short: 'Seu pet mais limpo do que no dia em que vocês se conheceram.',
      includes: ['Xampu adequado à pele e à pelagem', 'Secagem e escovação', 'Limpeza das orelhas'],
      price: { pequeno: 50, medio: 70, grande: 95 } },
    { id: 'tosa', name: 'Tosa', minutes: 60, img: 'dog-grooming', photo: 'grooming',
      short: 'Um visual nunca visto antes, do básico ao caprichado.',
      includes: ['Tosa higiênica ou completa', 'Corte de unhas', 'Acabamento na tesoura'],
      price: { pequeno: 65, medio: 85, grande: 120 } },
    { id: 'veterinario', name: 'Veterinário', minutes: 60, img: 'veterinarian-illustration', photo: 'veterinarian',
      short: 'Consulta de rotina, vacinas e orientação para o dia a dia.',
      includes: ['Avaliação geral', 'Revisão da carteira de vacinação', 'Orientação de alimentação'],
      price: { pequeno: 140, medio: 140, grande: 140 } },
    { id: 'taxidog', name: 'TaxiDog', minutes: 0, addon: true, img: 'taxidog-illustration', photo: 'taxidog',
      short: 'Buscamos e levamos seu pet de volta, com cinto e tudo.',
      includes: ['Ida e volta na região', 'Cinto de segurança para pets', 'Acompanha outro serviço'],
      price: { pequeno: 30, medio: 30, grande: 40 } }
  ];
  const OPEN = 10;
  const CLOSE = 18;
  const KEY = 'petshopmania:agendamentos';

  const pad = (n) => String(n).padStart(2, '0');
  const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const parse = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const money = (n) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  const longDate = (s) => parse(s).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const service = (id) => SERVICES.find((s) => s.id === id);

  let memory = [];
  const load = () => {
    try { const v = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(v) ? v : []; } catch { return memory; }
  };
  const save = (list) => {
    memory = list;
    try { localStorage.setItem(KEY, JSON.stringify(list)); } catch { /* sem armazenamento: vale só nesta página */ }
  };

  const duration = (ids) => ids.reduce((t, id) => t + service(id).minutes, 0);
  const hoursOf = (ids) => Math.max(1, Math.ceil(duration(ids) / 60));
  const total = (ids, size) => ids.reduce((t, id) => t + service(id).price[size], 0);

  /* Horários do dia: respeita domingo, hora atual, duração até o fechamento e reservas já feitas. */
  function slots(date, ids, ignoreId, now = new Date()) {
    if (parse(date).getDay() === 0 || date < iso(now)) return [];
    const need = hoursOf(ids);
    const busy = new Set();
    load().filter((b) => b.date === date && b.id !== ignoreId).forEach((b) => {
      for (let h = b.hour; h < b.hour + hoursOf(b.services); h++) busy.add(h);
    });
    const list = [];
    for (let h = OPEN; h < CLOSE; h++) {
      let free = h + need <= CLOSE && !(date === iso(now) && h <= now.getHours());
      for (let i = h; i < h + need; i++) if (busy.has(i)) free = false;
      list.push({ hour: h, free });
    }
    return list;
  }

  function openNow(now = new Date()) {
    const h = now.getHours();
    if (now.getDay() !== 0 && h >= OPEN && h < CLOSE) return { open: true, text: `Aberto agora, até as ${CLOSE}h` };
    const next = new Date(now);
    if (h >= OPEN) next.setDate(next.getDate() + 1);
    if (next.getDay() === 0) next.setDate(next.getDate() + 1);
    const label = iso(next) === iso(now) ? 'hoje' : next.toLocaleDateString('pt-BR', { weekday: 'long' });
    return { open: false, text: `Fechado agora. Abre ${label} às ${OPEN}h` };
  }

  function ics(b) {
    const stamp = (d) => `${iso(d).replace(/-/g, '')}T${pad(d.getHours())}${pad(d.getMinutes())}00`;
    const start = parse(b.date);
    start.setHours(b.hour);
    const end = new Date(start);
    end.setHours(b.hour + hoursOf(b.services));
    const text = (s) => s.replace(/[\\;,]/g, '\\$&').replace(/\r?\n/g, ' ');
    return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Pet Shop Mania//Demo//PT', 'BEGIN:VEVENT',
      `UID:${b.id}@petshopmania.example`, `DTSTAMP:${stamp(new Date())}`, `DTSTART:${stamp(start)}`, `DTEND:${stamp(end)}`,
      `SUMMARY:${text(`${b.pet}: ${b.services.map((i) => service(i).name).join(' + ')}`)}`,
      'LOCATION:Pet Shop Mania', 'END:VEVENT', 'END:VCALENDAR', ''].join('\r\n');
  }
  function downloadIcs(b) {
    const url = URL.createObjectURL(new Blob([ics(b)], { type: 'text/calendar' }));
    const a = Object.assign(document.createElement('a'), { href: url, download: `pet-shop-mania-${b.date}.ics` });
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  let timer;
  function toast(msg) {
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(timer);
    timer = setTimeout(() => t.classList.remove('show'), 3500);
  }
  return { SIZES, SERVICES, iso, parse, money, longDate, esc, service, load, save, duration, total, slots, openNow, ics, downloadIcs, toast };
})();
