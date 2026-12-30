export const LEVELS = ['A0', 'A1', 'A2', 'B1', 'B2', 'C1'] as const;
export type Level = (typeof LEVELS)[number];

export const LEVEL_INFO: Record<Level, { name: string; can: string }> = {
  A0: { name: 'Desde cero', can: 'Vas a empezar por saludar, presentarte y pedir cosas sencillas.' },
  A1: { name: 'Principiante', can: 'Puedes presentarte y entender frases cortas de todos los días.' },
  A2: { name: 'Básico', can: 'Puedes hablar de tu rutina y resolver situaciones conocidas.' },
  B1: { name: 'Intermedio', can: 'Puedes contar experiencias y dar tu opinión con frases conectadas.' },
  B2: { name: 'Intermedio alto', can: 'Puedes conversar con soltura y defender un punto de vista.' },
  C1: { name: 'Avanzado', can: 'Puedes expresarte con matices y entender ideas implícitas.' },
};

export type Band = 'basic' | 'middle' | 'high';
export const bandOf = (level: Level): Band =>
  level === 'A0' || level === 'A1' ? 'basic' : level === 'A2' || level === 'B1' ? 'middle' : 'high';
