import { expect, it } from 'vitest';
import { keyFor, load } from './store';

function fakeStorage(data: Record<string, unknown>): Storage {
  const map = new Map(Object.entries(data).map(([k, v]) => [k, JSON.stringify(v)]));
  return {
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => void map.set(k, v),
    removeItem: (k: string) => void map.delete(k),
  } as unknown as Storage;
}
const guest = { version: 1, days: ['2026-12-30'] };

it('la primera cuenta conserva lo practicado sin cuenta, y la segunda empieza limpia', () => {
  const storage = fakeStorage({ ethereum: guest });
  expect(load('ana', storage).days).toEqual(['2026-12-30']);
  expect(load('luis', storage).days).toEqual([]);
  expect(load('ana', storage).days).toEqual(['2026-12-30']);
});
it('una cuenta con avance propio no lo pierde por el de prueba', () => {
  const storage = fakeStorage({ ethereum: guest, [keyFor('ana')]: { version: 1, days: ['2026-01-01'] } });
  expect(load('ana', storage).days).toEqual(['2026-01-01']);
});
it('datos dañados no rompen la app', () => {
  expect(load(null, fakeStorage({ ethereum: 'x' })).days).toEqual([]);
});
