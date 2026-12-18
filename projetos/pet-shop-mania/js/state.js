/* Dados do visitante, guardados só no navegador dele. */
import { createStorage } from '../../shared/js/dom.js';
import { service, upgrade } from './core.js';

const storage = createStorage('petshopmania:');
export const { subscribe } = storage;
const list = (key) => { const v = storage.read(key, []); return Array.isArray(v) ? v : []; };

export const bookings = () => list('agendamentos').map(upgrade)
  .filter((b) => b.date && Number.isInteger(b.start) && Array.isArray(b.services) && b.services.every(service));
export const setBookings = (value) => storage.write('agendamentos', value);
export const saveBooking = (b) => setBookings([...bookings().filter((x) => x.id !== b.id), b]);

export const pets = () => list('pets');
export const setPets = (value) => storage.write('pets', value);
export const savePet = (p) => setPets(pets().some((x) => x.id === p.id) ? pets().map((x) => (x.id === p.id ? p : x)) : [...pets(), p]);

export const draft = () => storage.read('rascunho', null);
export const setDraft = (value) => storage.write('rascunho', value);

/* Mudanças feitas no painel nos atendimentos de exemplo: { id: { date, start } } */
export const moves = () => storage.read('painel', {});
export const setMoves = (value) => storage.write('painel', value);

export const newId = (prefix) => `${prefix}-${Date.now().toString(36).toUpperCase()}`;
