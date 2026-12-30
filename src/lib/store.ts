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

/** Donde se guardaba antes de que hubiera cuentas, y donde guarda quien prueba sin cuenta. */
const GUEST_KEY = 'ethereum';
export const keyFor = (accountId: string | null) => (accountId ? `${GUEST_KEY}:${accountId}` : GUEST_KEY);
const MAX_EVENTS = 3000;
const EMPTY: Saved = { version: 1, profile: null, days: [], secondsSpoken: 0, completed: [], events: [] };

function read(storage: Storage, key: string): Saved | null {
  try {
    const raw = JSON.parse(storage.getItem(key) ?? 'null');
    return raw?.version === 1 ? { ...EMPTY, ...raw } : null;
  } catch {
    return null;
  }
}

/**
 * Avance de una cuenta. La primera cuenta que entra en este navegador se queda con
 * lo que ya se había practicado sin cuenta, para que nadie pierda su racha.
 */
export function load(accountId: string | null, storage: Storage = localStorage): Saved {
  const own = read(storage, keyFor(accountId));
  if (own || !accountId) return own ?? EMPTY;
  const guest = read(storage, GUEST_KEY);
  if (!guest) return EMPTY;
  try {
    storage.setItem(keyFor(accountId), JSON.stringify(guest));
    storage.removeItem(GUEST_KEY);
  } catch { /* sin espacio o en modo privado */ }
  return guest;
}

export interface SessionResult { scenarioId: string; seconds: number; events: PracticeEvent[] }

export function useStore(accountId: string | null) {
  const [saved, setSaved] = useState(() => load(accountId));
  const update = useCallback((change: (s: Saved) => Saved) => {
    setSaved((current) => {
      const next = change(current);
      try { localStorage.setItem(keyFor(accountId), JSON.stringify(next)); } catch { /* sin espacio o en modo privado */ }
      return next;
    });
  }, [accountId]);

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
