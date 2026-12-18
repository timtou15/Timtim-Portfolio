import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as pet from '../pet-shop-mania/js/core.js';

const MONDAY = '2027-03-01';
const at = (date, hour, minute = 0) => { const d = pet.parse(date); d.setHours(hour, minute); return d; };
const booking = (start, services = ['banho'], date = MONDAY) => ({ id: `t${start}`, date, start, services });

test('preço soma serviços e dá 10% no combo de banho e tosa', () => {
  assert.deepEqual(pet.quote(['banho', 'tosa', 'taxidog'], 'pequeno'), { subtotal: 145, discount: 11.5, total: 133.5 });
  assert.equal(pet.quote(['banho', 'hidratacao'], 'grande').discount, 0);
  assert.equal(pet.quote([], 'medio').total, 0);
});

test('horário só fica livre quando o atendimento inteiro cabe', () => {
  const list = [booking(12 * 60)];
  assert.ok(pet.fits(list, MONDAY, 11 * 60, 60));
  assert.ok(!pet.fits(list, MONDAY, 11 * 60 + 30, 60));
  assert.ok(pet.fits(list, MONDAY, 13 * 60, 60));
  assert.ok(!pet.fits([], MONDAY, 17 * 60 + 30, 60), 'passaria do fechamento');
  assert.ok(!pet.fits([], MONDAY, 9 * 60 + 30, 30), 'antes de abrir');
  assert.ok(pet.fits(list, MONDAY, 12 * 60, 60, { ignore: 't720' }), 'ao remarcar, o próprio horário não conta');
});

test('domingo e horários passados não são oferecidos', () => {
  assert.ok(!pet.fits([], '2027-02-28', 11 * 60, 30));
  const now = at(MONDAY, 14, 10);
  const free = pet.slots([], MONDAY, 60, { now }).filter((s) => s.free).map((s) => pet.clock(s.start));
  assert.deepEqual(free, ['14h30', '15h', '15h30', '16h', '16h30', '17h']);
});

test('situação do dia no calendário', () => {
  const now = at(MONDAY, 8);
  const full = Array.from({ length: 8 }, (_, i) => booking((10 + i) * 60));
  assert.equal(pet.dayStatus([], MONDAY, 60, { now }), 'livre');
  assert.equal(pet.dayStatus(full, MONDAY, 60, { now }), 'lotado');
  assert.equal(pet.dayStatus([], '2027-03-07', 60, { now }), 'fechado');
  assert.equal(pet.dayStatus([], '2027-02-26', 60, { now }), 'fora');
  assert.equal(pet.dayStatus([], pet.addDays(MONDAY, pet.MAX_DAYS + 1), 60, { now }), 'fora');
});

test('grade do mês começa no domingo e tem todos os dias', () => {
  const weeks = pet.monthGrid(2028, 1); // fevereiro de ano bissexto
  assert.ok(weeks.every((w) => w.length === 7));
  assert.equal(weeks.flat().filter(Boolean).length, 29);
  weeks.forEach((w) => w.forEach((d, i) => d && assert.equal(pet.parse(d).getDay(), i)));
});

test('agendamentos da versão antiga são convertidos', () => {
  assert.deepEqual(pet.upgrade({ id: 'a', hour: 14 }), { id: 'a', start: 840 });
  assert.deepEqual(pet.upgrade({ id: 'a', start: 870 }), { id: 'a', start: 870 });
});

test('aviso de aberto ou fechado', () => {
  assert.ok(pet.openNow(at(MONDAY, 10)).open);
  assert.ok(!pet.openNow(at(MONDAY, 18)).open);
  assert.match(pet.openNow(at('2027-03-06', 19)).text, /segunda-feira/); // sábado à noite
  assert.match(pet.openNow(at('2027-02-28', 12)).text, /segunda-feira/); // domingo
});

test('vacinas: em dia, perto de vencer e atrasada', () => {
  assert.equal(pet.vaccineStatus('2027-06-01', MONDAY).level, 'ok');
  assert.equal(pet.vaccineStatus('2027-03-11', MONDAY).text, 'Vence em 10 dias');
  assert.equal(pet.vaccineStatus('2027-02-28', MONDAY).text, 'Atrasada há 1 dia');
  assert.equal(pet.vaccineStatus('', MONDAY).level, 'ok');
});

test('arquivo de agenda tem início, fim e texto protegido', () => {
  const file = pet.ics({ ...booking(870, ['banho', 'corte-unhas']), pet: 'Rex; o rei, 1º' }, at(MONDAY, 9));
  assert.match(file, /DTSTART:20270301T143000\r\n/);
  assert.match(file, /DTEND:20270301T160000\r\n/);
  assert.ok(file.includes('SUMMARY:Rex\\; o rei\\, 1º: Banho + Corte de unhas'));
});

test('semana de exemplo é estável, sem conflitos e dentro do expediente', () => {
  for (let i = 0; i < 60; i++) {
    const start = pet.addDays(MONDAY, i * 7);
    const week = pet.sampleWeek(start);
    assert.deepEqual(week, pet.sampleWeek(start));
    assert.ok(week.length > 6);
    week.forEach((b) => assert.ok(pet.fits(week, b.date, b.start, pet.duration(b.services), { ignore: b.id }), b.id));
  }
});

test('no painel, o agendamento real tem prioridade sobre o exemplo', () => {
  const [first] = pet.sampleWeek(MONDAY);
  const real = { ...booking(first.start, ['banho'], first.date), id: 'real', total: 50 };
  const board = pet.boardWeek(MONDAY, [real]);
  assert.ok(board.includes(real));
  assert.ok(!board.some((b) => b.id === first.id));
  const s = pet.stats(board, MONDAY);
  assert.equal(s.count, board.length);
  assert.equal(s.days.reduce((t, d) => t + d.revenue, 0), s.revenue);
  assert.ok(s.occupancy > 0 && s.occupancy <= 1);
});
