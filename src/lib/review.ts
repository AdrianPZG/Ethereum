import type { PracticeEvent } from './store';

export interface HardWord { word: string; phrase: string; misses: number }

/** Palabras cuyo intento más reciente no salió claro, primero las más falladas. */
export function hardWords(events: PracticeEvent[], limit = 6): HardWord[] {
  const seen = new Map<string, HardWord & { last: string }>();
  for (const e of events) {
    if (e.kind !== 'word') continue;
    const w = seen.get(e.word) ?? { word: e.word, phrase: e.phrase, misses: 0, last: '' };
    if (e.status !== 'clear') { w.misses++; w.phrase = e.phrase; }
    w.last = e.status;
    seen.set(e.word, w);
  }
  return [...seen.values()].filter((w) => w.last !== 'clear').sort((a, b) => b.misses - a.misses).slice(0, limit);
}

export interface FrequentMistake { rule: string; before: string; after: string; why: string; times: number }

export function frequentMistakes(events: PracticeEvent[], limit = 3): FrequentMistake[] {
  const seen = new Map<string, FrequentMistake>();
  for (const e of events) {
    if (e.kind !== 'mistake') continue;
    seen.set(e.rule, { rule: e.rule, before: e.before, after: e.after, why: e.why, times: (seen.get(e.rule)?.times ?? 0) + 1 });
  }
  return [...seen.values()].sort((a, b) => b.times - a.times).slice(0, limit);
}
