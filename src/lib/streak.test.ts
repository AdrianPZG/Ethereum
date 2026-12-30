import { expect, it } from 'vitest';
import { currentStreak, dayKey, weekOf } from './streak';

const today = new Date(2027, 0, 2, 9);

it('cuenta días seguidos aunque cambie el año', () => {
  expect(currentStreak(['2026-12-31', '2027-01-01', '2027-01-02'], today)).toBe(3);
});
it('mantiene la racha si hoy todavía no practicas', () => {
  expect(currentStreak(['2026-12-31', '2027-01-01'], today)).toBe(2);
});
it('se corta si faltó un día completo', () => {
  expect(currentStreak(['2026-12-30', '2026-12-31'], today)).toBe(0);
});
it('la semana va de lunes a domingo', () => {
  expect(weekOf(today).map(dayKey)).toEqual(['2026-12-28', '2026-12-29', '2026-12-30', '2026-12-31', '2027-01-01', '2027-01-02', '2027-01-03']);
});
