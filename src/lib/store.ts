/** Lo que la app recuerda, guardado en este navegador. */
import { useCallback, useState } from 'react';
import type { GoalId } from '../data/goals';
import type { Level } from '../data/levels';
import type { TutorId } from '../data/tutors';
import type { WordStatus } from './match';
import { dayKey } from './streak';

/**
 * Registro de práctica. Cada intento queda como un evento con el mismo formato:
 * es la materia prima del modelo que más adelante decidirá qué conviene repasar.
 */
export type PracticeEvent =
  | { kind: 'word'; at: number; word: string; status: WordStatus; phrase: string }
  | { kind: 'mistake'; at: number; rule: string; before: string; after: string; why: string };

export interface Profile { name: string; goal: GoalId; goalNote: string; level: Level; tutor: TutorId }

export interface Saved {
  version: 1;
  profile: Profile | null;
  days: string[];
  secondsSpoken: number;
  completed: string[];
  events: PracticeEvent[];
}

const KEY = 'ethereum';
const MAX_EVENTS = 3000;
const EMPTY: Saved = { version: 1, profile: null, days: [], secondsSpoken: 0, completed: [], events: [] };

function load(): Saved {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    return raw?.version === 1 ? { ...EMPTY, ...raw } : EMPTY;
  } catch {
    return EMPTY;
  }
}

export interface SessionResult { scenarioId: string; seconds: number; events: PracticeEvent[] }

export function useStore() {
  const [saved, setSaved] = useState(load);
  const update = useCallback((change: (s: Saved) => Saved) => {
    setSaved((current) => {
      const next = change(current);
      try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* sin espacio o en modo privado */ }
      return next;
    });
  }, []);

  return {
    saved,
    setProfile: (profile: Profile | null) => update((s) => ({ ...s, profile })),
    finishSession: (r: SessionResult) => update((s) => ({
      ...s,
      days: [...new Set([...s.days, dayKey(new Date())])],
      secondsSpoken: s.secondsSpoken + r.seconds,
      completed: [...new Set([...s.completed, r.scenarioId])],
      events: [...s.events, ...r.events].slice(-MAX_EVENTS),
    })),
  };
}
