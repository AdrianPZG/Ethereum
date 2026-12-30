import { expect, it } from 'vitest';
import { frequentMistakes, hardWords } from './review';
import type { PracticeEvent } from './store';

const word = (w: string, status: 'clear' | 'near' | 'missed'): PracticeEvent => ({ kind: 'word', at: 0, word: w, status, phrase: `say ${w}` });

it('una palabra sale de la lista cuando por fin se dice clara', () => {
  const words = hardWords([word('sheep', 'near'), word('think', 'missed'), word('sheep', 'clear')]);
  expect(words.map((w) => w.word)).toEqual(['think']);
});
it('junta los errores del mismo tipo', () => {
  const e: PracticeEvent = { kind: 'mistake', at: 0, rule: 'age', before: 'a', after: 'b', why: 'c' };
  expect(frequentMistakes([e, e])[0]).toMatchObject({ rule: 'age', times: 2 });
});
