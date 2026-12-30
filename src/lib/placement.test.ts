import { describe, expect, it } from 'vitest';
import { LEVELS, type Level } from '../data/levels';
import { PLACEMENT_ITEMS } from '../data/placement';
import { type Answer, isDone, levelFrom, MAX_ITEMS, nextItem, shuffledOptions } from './placement';

function simulate(knows: (level: Level) => boolean) {
  const answers: Answer[] = [];
  while (!isDone(answers)) {
    const item = nextItem(answers, PLACEMENT_ITEMS)!;
    answers.push({ item, correct: knows(item.level) });
  }
  return { level: levelFrom(answers), answers };
}

describe('prueba de nivel', () => {
  it.each(LEVELS.map((l) => [l]))('ubica en %s a quien domina hasta ese nivel', (level) => {
    const result = simulate((l) => LEVELS.indexOf(l) <= LEVELS.indexOf(level));
    expect(result.level).toBe(level);
    expect(result.answers.length).toBeLessThanOrEqual(MAX_ITEMS);
  });
  it('termina pronto si no se sabe nada', () => {
    expect(simulate(() => false).answers.length).toBe(5);
  });
  it('no repite preguntas', () => {
    const ids = simulate(() => true).answers.map((a) => a.item.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
  it('la respuesta correcta cambia de posición', () => {
    const positions = new Set(PLACEMENT_ITEMS.map((i) => shuffledOptions(i).indexOf(i.options[0])));
    expect(positions.size).toBe(4);
  });
});
