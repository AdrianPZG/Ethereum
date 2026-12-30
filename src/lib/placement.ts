/**
 * Prueba de nivel adaptativa, con Teoría de Respuesta al Ítem (modelo de 3 parámetros).
 *
 * La habilidad es un número θ que no vemos. Empezamos con una distribución amplia
 * sobre θ y la actualizamos con Bayes en cada respuesta. La siguiente pregunta es la
 * de dificultad más cercana a nuestra estimación, porque es la que más información da.
 *
 * Las dificultades son supuestos iniciales por nivel. Con respuestas reales de
 * usuarios se podrán calibrar por pregunta.
 */
import type { Level } from '../data/levels';
import type { ItemLevel, PlacementItem } from '../data/placement';

const DIFFICULTY: Record<ItemLevel, number> = { A1: -2, A2: -1, B1: 0, B2: 1, C1: 2 };
const DISCRIMINATION = 1.7; // qué tanto separa una pregunta a quien sabe de quien no
const GUESS = 0.15; // probabilidad de acertar sin saber; baja porque existe "No lo sé"
const PRIOR = { mean: -0.3, sd: 1.7 };
const GRID = Array.from({ length: 81 }, (_, i) => -4 + i * 0.1);

export const MIN_ITEMS = 8;
export const MAX_ITEMS = 14;
const ENOUGH_CERTAINTY = 0.45;

export interface Answer { item: PlacementItem; correct: boolean }

const pCorrect = (theta: number, level: ItemLevel) =>
  GUESS + (1 - GUESS) / (1 + Math.exp(-DISCRIMINATION * (theta - DIFFICULTY[level])));

export function estimate(answers: Answer[]): { mean: number; sd: number } {
  const weights = GRID.map((theta) => {
    let w = Math.exp(-0.5 * ((theta - PRIOR.mean) / PRIOR.sd) ** 2);
    for (const { item, correct } of answers) {
      const p = pCorrect(theta, item.level);
      w *= correct ? p : 1 - p;
    }
    return w;
  });
  const total = weights.reduce((a, b) => a + b, 0);
  const mean = GRID.reduce((s, t, i) => s + t * weights[i], 0) / total;
  const variance = GRID.reduce((s, t, i) => s + (t - mean) ** 2 * weights[i], 0) / total;
  return { mean, sd: Math.sqrt(variance) };
}

export function isDone(answers: Answer[]): boolean {
  if (answers.length >= MAX_ITEMS) return true;
  // Si las primeras cinco fallan, no tiene caso seguir: se empieza desde cero.
  if (answers.length >= 5 && answers.every((a) => !a.correct)) return true;
  return answers.length >= MIN_ITEMS && estimate(answers).sd < ENOUGH_CERTAINTY;
}

export function nextItem(answers: Answer[], bank: PlacementItem[]): PlacementItem | undefined {
  const { mean } = estimate(answers);
  const used = new Set(answers.map((a) => a.item.id));
  const lastWasListening = Boolean(answers.at(-1)?.item.listen);
  return bank
    .filter((i) => !used.has(i.id))
    .sort((a, b) => {
      const byDifficulty = Math.abs(DIFFICULTY[a.level] - mean) - Math.abs(DIFFICULTY[b.level] - mean);
      if (byDifficulty) return byDifficulty;
      // A igual dificultad, alterna entre leer y escuchar.
      return Number(Boolean(a.listen) === lastWasListening) - Number(Boolean(b.listen) === lastWasListening);
    })[0];
}

export function levelFrom(answers: Answer[]): Level {
  if (answers.every((a) => !a.correct)) return 'A0';
  const { mean } = estimate(answers);
  if (mean < -2.1) return 'A0';
  if (mean < -1.1) return 'A1';
  if (mean < -0.1) return 'A2';
  if (mean < 0.9) return 'B1';
  if (mean < 1.8) return 'B2';
  return 'C1';
}

/** Orden estable de opciones para que la correcta no caiga siempre en el mismo sitio. */
export function shuffledOptions(item: PlacementItem): string[] {
  const hash = (s: string) => [...s].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261);
  return [...item.options].sort((a, b) => hash(item.id + a) - hash(item.id + b));
}
