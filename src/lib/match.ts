/**
 * Compara la frase esperada con lo que oyó el reconocedor.
 *
 * La idea central: "no te entendí" y "te entendí, pero sonó distinto" son cosas
 * diferentes. Por eso cada palabra termina en uno de tres estados:
 *   clear   se oyó tal cual
 *   near    se oyó algo que suena parecido (ship en vez de sheep)
 *   missed  no se oyó nada que se le parezca
 */
import { editDistance, toWords } from './text';

export type WordStatus = 'clear' | 'near' | 'missed';
export interface WordResult { word: string; status: WordStatus; heard?: string; tip?: string }
export interface MatchResult { words: WordResult[]; score: number; understood: boolean }

const NEAR_CREDIT = 0.7;
const PASS = 0.8;

/**
 * Esqueleto de sonidos de una palabra. Junta los sonidos que quienes hablamos
 * español solemos confundir. "th" puede sonar a t, s o f, así que da varias claves.
 */
export function soundKeys(word: string): string[] {
  const base = word
    .replace(/'/g, '')
    .replace(/^kn/, 'n').replace(/^wr/, 'r')
    .replace(/igh/g, 'i').replace(/gh/g, '')
    .replace(/ph/g, 'f').replace(/tch|ch|sh/g, 'C')
    .replace(/ck|q/g, 'k').replace(/x/g, 'ks')
    .replace(/c(?=[eiy])/g, 's').replace(/c/g, 'k')
    .replace(/v/g, 'b').replace(/z/g, 's')
    .replace(/^y/, 'J').replace(/j|dge?/g, (m) => (m === 'd' ? 'd' : 'J'))
    .replace(/th/g, 'T')
    .replace(/d/g, 't')
    .replace(/[aeiouyh]/g, '')
    .replace(/(.)\1+/g, '$1');
  if (!base.includes('T')) return [base];
  return ['t', 's', 'f'].map((s) => base.replace(/T/g, s).replace(/(.)\1+/g, '$1'));
}

export function soundsLike(a: string, b: string): boolean {
  if (a === b) return true;
  const distance = editDistance(a, b);
  if (Math.max(a.length, b.length) >= 5 && 1 - distance / Math.max(a.length, b.length) >= 0.75) return true;
  const keysB = soundKeys(b);
  return soundKeys(a).some((k) => k !== '' && keysB.includes(k) && (k.length >= 2 || distance <= 1));
}

/** Consejo corto cuando la diferencia coincide con una dificultad típica del español. */
export function pronunciationTip(target: string, heard: string): string | undefined {
  if (target === heard) return undefined;
  if (target === `${heard}s` || target === `${heard}es`) return 'Marca la s del final: cambia el significado.';
  if (target === `${heard}ed` || target === `${heard}d`) return 'Marca la terminación del pasado, aunque sea breve.';
  if (target.includes('th')) return 'Para th, asoma la punta de la lengua entre los dientes y suelta aire.';
  if (/^s[ptkcmnlq]/.test(target) && heard.startsWith('e')) return 'Empieza directo en la s, sin una e antes.';
  if (target.includes('v') && heard.includes('b')) return 'Para v, apoya los dientes de arriba en el labio de abajo.';
  if (target.includes('sh') && heard.includes('ch')) return 'sh es suave y continua, como pedir silencio.';
  if (/ee|ea/.test(target) && /i/.test(heard)) return 'Alarga la i y sonríe un poco: es un sonido largo.';
  if (/i/.test(target) && /ee|ea/.test(heard)) return 'Es una i corta y relajada, casi entre i y e.';
  if (/^y/.test(target) && /^j/.test(heard)) return 'La y inicial es suave, como la i de hielo.';
  return undefined;
}

/** Alinea dos listas de palabras (Needleman-Wunsch) y clasifica cada palabra esperada. */
function align(target: string[], heard: string[]): WordResult[] {
  const GAP = 1;
  const cost = (a: string, b: string) => (a === b ? 0 : soundsLike(a, b) ? 0.4 : 1.6);
  const d: number[][] = target.map(() => []);
  d.push([]);
  for (let i = 0; i <= target.length; i++) d[i][0] = i * GAP;
  for (let j = 0; j <= heard.length; j++) d[0][j] = j * GAP;
  for (let i = 1; i <= target.length; i++) {
    for (let j = 1; j <= heard.length; j++) {
      d[i][j] = Math.min(
        d[i - 1][j - 1] + cost(target[i - 1], heard[j - 1]),
        d[i - 1][j] + GAP,
        d[i][j - 1] + GAP,
      );
    }
  }
  const out: WordResult[] = [];
  let i = target.length;
  let j = heard.length;
  while (i > 0) {
    const word = target[i - 1];
    if (j > 0 && Math.abs(d[i][j] - d[i - 1][j - 1] - cost(word, heard[j - 1])) < 1e-9) {
      const h = heard[j - 1];
      if (h === word) out.push({ word, status: 'clear' });
      else if (soundsLike(word, h)) out.push({ word, status: 'near', heard: h, tip: pronunciationTip(word, h) });
      else out.push({ word, status: 'missed', heard: h });
      i--; j--;
    } else if (j > 0 && Math.abs(d[i][j] - d[i][j - 1] - GAP) < 1e-9) j--;
    else { out.push({ word, status: 'missed' }); i--; }
  }
  return out.reverse();
}

/**
 * `alternatives` viene ordenado de más a menos probable. Si una palabra solo
 * aparece bien en una alternativa secundaria, cuenta como "near": el reconocedor
 * la consideró posible, pero otra cosa le sonó más.
 */
export function matchPhrase(target: string, alternatives: string[]): MatchResult {
  const words = toWords(target);
  const best = align(words, toWords(alternatives[0] ?? ''));
  for (const alternative of alternatives.slice(1)) {
    align(words, toWords(alternative)).forEach((result, i) => {
      if (best[i].status === 'missed' && result.status !== 'missed') {
        const heard = best[i].heard ?? result.heard;
        best[i] = { word: words[i], status: 'near', heard, tip: heard ? pronunciationTip(words[i], heard) : undefined };
      }
    });
  }
  const credit = best.reduce((s, w) => s + (w.status === 'clear' ? 1 : w.status === 'near' ? NEAR_CREDIT : 0), 0);
  const score = words.length ? credit / words.length : 0;
  // El redondeo evita que 0.7 + 0.7 + 1 se quede fuera por un decimal.
  return { words: best, score, understood: Math.round(score * 100) / 100 >= PASS };
}
