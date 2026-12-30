/**
 * Voz del navegador: hablar (SpeechSynthesis) y escuchar (SpeechRecognition).
 * Todo lo demás depende de estas dos funciones, así que para cambiar de motor
 * (por ejemplo a Whisper) solo hay que reescribir este archivo.
 */

// --- Hablar -----------------------------------------------------------------

export const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window;

function pickVoice(lang: string, female: boolean): SpeechSynthesisVoice | undefined {
  const base = lang.split('-')[0];
  const voices = speechSynthesis.getVoices().filter((v) => v.lang.replace('_', '-').split('-')[0] === base);
  const names = female
    ? /female|aria|jenny|zira|samantha|libby|sonia|hazel|natasha|catherine|karen|susan/i
    : /\bmale|guy|david|mark|ryan|george|daniel|thomas/i;
  const score = (v: SpeechSynthesisVoice) =>
    (v.lang.replace('_', '-') === lang ? 4 : 0) + (names.test(v.name) ? 2 : 0) + (/natural|online|google/i.test(v.name) ? 1 : 0);
  return voices.sort((a, b) => score(b) - score(a))[0];
}

/** Si este equipo tiene una voz para ese idioma. Evita leer japonés con acento español. */
export const hasVoice = (lang: string) => canSpeak && Boolean(pickVoice(lang, true));

/** Dice el texto y resuelve al terminar. Nunca se queda colgada aunque falle la voz. */
export function speak(text: string, opts: { lang: string; female: boolean; rate?: number }): Promise<void> {
  if (!canSpeak) return Promise.resolve();
  speechSynthesis.cancel();
  return new Promise((resolve) => {
    const u = new SpeechSynthesisUtterance(text);
    const voice = pickVoice(opts.lang, opts.female);
    if (voice) u.voice = voice;
    u.lang = voice?.lang ?? opts.lang;
    u.rate = opts.rate ?? 1;
    const limit = window.setTimeout(done, 3000 + (text.length * 110) / u.rate);
    function done() {
      window.clearTimeout(limit);
      resolve();
    }
    u.onend = done;
    u.onerror = done;
    speechSynthesis.speak(u);
  });
}

export function stopSpeaking(): void {
  if (canSpeak) speechSynthesis.cancel();
}

// --- Escuchar ---------------------------------------------------------------

interface RecognitionAlternative { transcript: string }
interface RecognitionResult { isFinal: boolean; length: number; [i: number]: RecognitionAlternative }
interface RecognitionEvent { results: { length: number; [i: number]: RecognitionResult } }
interface Recognition {
  lang: string; continuous: boolean; interimResults: boolean; maxAlternatives: number;
  onresult: ((e: RecognitionEvent) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void; stop(): void; abort(): void;
}

function recognitionClass(): (new () => Recognition) | undefined {
  const w = window as unknown as Record<string, new () => Recognition>;
  return w.SpeechRecognition ?? w.webkitSpeechRecognition;
}
export const canListen = () => Boolean(recognitionClass());

export type ListenError = 'blocked' | 'silence' | 'network' | 'no-mic' | 'other';
export interface Heard { alternatives: string[]; seconds: number }
export interface Listener { stop(): void; cancel(): void }

const MAX_ALTERNATIVES = 5;
/** Pausa que damos para pensar antes de cerrar el micrófono. */
const PAUSE_MS = 2600;

export function listen(opts: {
  lang: string;
  onInterim(text: string): void;
  onDone(heard: Heard): void;
  onError(error: ListenError): void;
}): Listener {
  const Class = recognitionClass();
  if (!Class) {
    opts.onError('other');
    return { stop() {}, cancel() {} };
  }
  const rec = new Class();
  rec.lang = opts.lang;
  rec.continuous = true; // sin esto se corta en la primera duda
  rec.interimResults = true;
  rec.maxAlternatives = MAX_ALTERNATIVES;

  let firstSound = 0;
  let lastSound = 0;
  let results: RecognitionEvent['results'] | null = null;
  let error: ListenError | null = null;
  let cancelled = false;
  let timer = 0;

  rec.onresult = (e) => {
    results = e.results;
    lastSound = Date.now();
    firstSound ||= lastSound;
    opts.onInterim(Array.from({ length: e.results.length }, (_, i) => e.results[i][0].transcript.trim()).join(' '));
    window.clearTimeout(timer);
    timer = window.setTimeout(() => rec.stop(), PAUSE_MS);
  };
  rec.onerror = (e) => {
    if (e.error === 'aborted') return;
    error = ({
      'not-allowed': 'blocked', 'service-not-allowed': 'blocked', 'no-speech': 'silence',
      network: 'network', 'audio-capture': 'no-mic',
    } as Record<string, ListenError>)[e.error] ?? 'other';
  };
  rec.onend = () => {
    window.clearTimeout(timer);
    if (cancelled) return;
    const alternatives = combine(results);
    if (alternatives.length) opts.onDone({ alternatives, seconds: (lastSound - firstSound) / 1000 + 0.5 });
    else opts.onError(error ?? 'silence');
  };
  try {
    rec.start();
  } catch {
    window.setTimeout(() => opts.onError('other'));
  }
  return {
    stop: () => rec.stop(),
    cancel: () => { cancelled = true; window.clearTimeout(timer); rec.abort(); },
  };
}

/** Une los segmentos: la alternativa n de la frase es la alternativa n de cada segmento. */
function combine(results: RecognitionEvent['results'] | null): string[] {
  if (!results) return [];
  const out = new Set<string>();
  for (let n = 0; n < MAX_ALTERNATIVES; n++) {
    const parts: string[] = [];
    for (let i = 0; i < results.length; i++) parts.push((results[i][n] ?? results[i][0]).transcript.trim());
    const text = parts.join(' ').trim();
    if (text) out.add(text);
  }
  return [...out];
}
