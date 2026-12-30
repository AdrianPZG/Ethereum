import { expect, it } from 'vitest';
import { COUNTRIES, toInternational } from './phone';

const mx = COUNTRIES[0];
const us = COUNTRIES[1];

it.each(['55 1234 5678', '(55) 1234-5678', '+52 55 1234 5678', '+52 1 55 1234 5678', '52 55 1234 5678', '0052 5512345678'])(
  'México: %s', (n) => expect(toInternational(n, mx)).toBe('+525512345678'));
it('un número local que empieza con 52 no pierde dígitos', () => {
  expect(toInternational('5212345678', mx)).toBe('+525212345678');
});
it.each(['', '55 1234', '551234567890123', '+1 415 555 2671'])('rechaza "%s" para México', (n) => {
  expect(toInternational(n, mx)).toBeNull();
});
it('Estados Unidos', () => expect(toInternational('415-555-2671', us)).toBe('+14155552671'));
