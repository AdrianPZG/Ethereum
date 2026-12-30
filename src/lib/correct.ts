/**
 * Corrector de errores frecuentes de quienes hablamos español.
 *
 * Son reglas y no un modelo a propósito: responden al instante, funcionan sin
 * internet y siempre pueden explicar por qué. No cubren todo; cuando no detectan
 * nada, la app no afirma que la frase sea perfecta.
 */
export interface Correction { id: string; before: string; after: string; why: string }
export interface CorrectionResult { corrected: string; corrections: Correction[] }

interface Rule {
  id: string;
  find: RegExp;
  fix: string | ((...groups: string[]) => string);
  why: string;
}

const PAST: Record<string, string> = {
  went: 'go', saw: 'see', had: 'have', did: 'do', ate: 'eat', took: 'take', came: 'come', got: 'get',
  said: 'say', told: 'tell', knew: 'know', thought: 'think', bought: 'buy', made: 'make', gave: 'give',
  found: 'find', slept: 'sleep', spoke: 'speak', wrote: 'write', wanted: 'want', worked: 'work',
  liked: 'like', needed: 'need', played: 'play', finished: 'finish', started: 'start', studied: 'study',
};
const NUM = '\\d+|(?:twenty|thirty|forty|fifty|sixty|seventy)(?:[ -](?:one|two|three|four|five|six|seven|eight|nine))?|eighteen|nineteen';
const JOBS = 'student|teacher|engineer|developer|programmer|designer|nurse|doctor|lawyer|analyst|accountant|architect|chef|driver|manager|intern';
const an = (word: string) => (/^[aeiou]/i.test(word) ? 'an' : 'a');

const RULES: Rule[] = [
  {
    id: 'age', find: new RegExp(`\\bI have (${NUM}) years(?: old)?\\b(?! of| in)`, 'gi'),
    fix: (_m, n) => `I am ${n} years old`, why: 'La edad se dice con "be": en inglés eres de una edad, no la tienes.',
  },
  { id: 'agree', find: /\bI(?: am|'m) (not )?agree\b/gi, fix: (_m, not) => (not ? "I don't agree" : 'I agree'), why: '"Agree" ya es el verbo "estar de acuerdo"; no lleva "am".' },
  { id: 'people', find: /(?<!\bof |\bof the )\bpeople (is|was|has)\b/gi, fix: (_m, v) => `people ${{ is: 'are', was: 'were', has: 'have' }[v.toLowerCase()]}`, why: '"People" es plural: son varias personas.' },
  {
    id: 'third-have',
    find: /(?<!\b(?:do|does|did|will|can|could|would|should|may|might|must|let|make|help|doesn't|didn't|has|had|if|that|and) )\b(he|she|it) have\b/gi,
    fix: (_m, s) => `${s} has`, why: 'Con he, she e it, "have" cambia a "has".',
  },
  { id: 'third-dont', find: /\b(he|she|it) don't\b/gi, fix: (_m, s) => `${s} doesn't`, why: 'Con he, she e it se usa "doesn\'t".' },
  { id: 'explain', find: /\b(explain|explained) (me|us|him|her|them)\b/gi, fix: (_m, v, p) => `${v} to ${p}`, why: '"Explain" necesita "to" antes de la persona.' },
  { id: 'depends', find: /\bdepend(s?) of\b/gi, fix: (_m, s) => `depend${s} on`, why: 'En inglés algo depende "on" otra cosa, no "of".' },
  {
    id: 'didnt-past', find: new RegExp(`\\b(didn't|did not) (${Object.keys(PAST).join('|')})\\b`, 'gi'),
    fix: (_m, d, v) => `${d} ${PAST[v.toLowerCase()]}`, why: '"Didn\'t" ya marca el pasado, así que el verbo va en su forma base.',
  },
  { id: 'am-verb', find: /\bI(?:'m| am) (work|live|want|need|study|think|know|have|speak)\b/gi, fix: (_m, v) => `I ${v}`, why: 'Con un verbo de acción o deseo en presente no hace falta "am".' },
  { id: 'job-article', find: new RegExp(`\\b(I am|I'm|he is|he's|she is|she's) ((?:software |data |civil |graphic )?)(${JOBS})\\b`, 'gi'), fix: (_m, s, adj, j) => `${s} ${an(adj || j)} ${adj}${j}`, why: 'Las profesiones llevan "a" o "an".' },
  { id: 'double-comparative', find: /\bmore (better|worse|easier|cheaper|bigger|faster|older|younger|smaller)\b/gi, fix: (_m, c) => c, why: 'Ese adjetivo ya está en comparativo; "more" sobra.' },
  { id: 'make-question', find: /\b(make|do) (you )?a question\b/gi, fix: (_m, _v, you) => `ask ${you || ''}a question`, why: 'Las preguntas se "ask", no se "make".' },
  { id: 'make-party', find: /\bmake a party\b/gi, fix: 'have a party', why: 'Una fiesta se "have" o se "throw".' },
  {
    id: 'perfect-duration',
    find: /\bI (live|work|study) ((?:here|there|(?:in|at) \w+) )?since (\d+|two|three|four|five|six|seven|eight|nine|ten|many|a few|a) (years?|months?|weeks?|days?)\b(?! ago)/gi,
    fix: (_m, v, place, n, u) => `I have ${{ live: 'lived', work: 'worked', study: 'studied' }[v.toLowerCase()]} ${place || ''}for ${n} ${u}`,
    why: 'Algo que empezó antes y sigue hoy va con "have" + participio, y la duración con "for".',
  },
  { id: 'since-for', find: /\bsince (\d+|two|three|four|five|six|seven|eight|nine|ten|many|a few|a) (years?|months?|weeks?|days?)\b(?! ago)/gi, fix: (_m, n, u) => `for ${n} ${u}`, why: 'Para una duración usa "for"; "since" va con el momento en que empezó.' },
  { id: 'want-that', find: /\bwant that (you|he|she|they|we) (\w+)\b/gi, fix: (_m, p, v) => `want ${{ you: 'you', he: 'him', she: 'her', they: 'them', we: 'us' }[p.toLowerCase()]} to ${v}`, why: 'En inglés es "want" + persona + "to" + verbo, sin "that".' },
  { id: 'uncountable', find: /\b(information|advice|homework|furniture|equipment)s\b/gi, fix: (_m, w) => w, why: 'Esa palabra es incontable: no tiene plural.' },
  { id: 'missing-it', find: /^(is|was) (?=(?:very|really|so|important|good|nice|difficult|easy|beautiful|interesting|expensive|cheap|because)\b)/i, fix: (_m, v) => `It ${v.toLowerCase()} `, why: 'En inglés el sujeto no se omite: hace falta "it".' },
  { id: 'missing-it', find: /\bbecause (is|was) (?=(?:very|really|so|important|good|nice|difficult|easy|beautiful|interesting|expensive|cheap|a|my|the)\b)/gi, fix: (_m, v) => `because it ${v} `, why: 'En inglés el sujeto no se omite: hace falta "it".' },
  { id: 'want-to', find: /\b(want|need) (eat|go|read|listen|learn|speak|cook|see|buy|be|have|know|visit|travel|improve|practice)\b/gi, fix: (_m, a, b) => `${a} to ${b}`, why: 'Entre "want" o "need" y otro verbo va "to".' },
  { id: 'modal-to', find: /\b(can|must|should) to (?=[a-z])/gi, fix: (_m, m) => `${m} `, why: 'Después de can, must y should el verbo va sin "to".' },
  { id: 'arrive', find: /\b(arrive|arrived|arrives) to\b/gi, fix: (_m, v) => `${v} at`, why: 'Se llega "at" un lugar, o "in" una ciudad o país.' },
  { id: 'married', find: /\bmarried with (?=(?:a|an|my|his|her|the|him)\b)/gi, fix: 'married to ', why: 'Se está casado "to" alguien.' },
  { id: 'go-home', find: /\b(go|went|going) to home\b/gi, fix: (_m, v) => `${v} home`, why: '"Home" no lleva "to" con verbos de movimiento.' },
  { id: 'listen-to', find: /\b(listen|listening|listened) (?=(?:music|the|a|my|your|songs|podcasts|me|him|her|them)\b)/gi, fix: (_m, v) => `${v} to `, why: '"Listen" necesita "to" antes de lo que escuchas.' },
  { id: 'wait-for', find: /\b(wait|waiting|waited) (?=(?:me|you|him|her|us|them)\b)/gi, fix: (_m, v) => `${v} for `, why: 'Se espera "for" alguien.' },
];

export function correct(text: string): CorrectionResult {
  let corrected = text.trim().replace(/[’‘]/g, "'").replace(/\bi\b/g, 'I');
  const corrections: Correction[] = [];
  for (const rule of RULES) {
    corrected = corrected.replace(rule.find, (...args) => {
      const groups = args.filter((a) => typeof a === 'string' || a === undefined) as string[];
      const before = groups[0];
      const after = typeof rule.fix === 'string' ? rule.fix : rule.fix(...groups);
      corrections.push({ id: rule.id, before: before.trim(), after: after.trim(), why: rule.why });
      return after;
    });
  }
  return { corrected, corrections };
}
