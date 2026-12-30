export type Topic = 'work' | 'interview' | 'friends' | 'travel' | 'fun';
export type GoalId = Topic | 'other';

export const GOALS: { id: GoalId; label: string; detail: string }[] = [
  { id: 'work', label: 'Para mi trabajo', detail: 'Reuniones, mensajes y explicar lo que haces' },
  { id: 'interview', label: 'Para una entrevista', detail: 'Presentarte, contar tu experiencia, negociar' },
  { id: 'friends', label: 'Para hablar con amigos', detail: 'Conocer gente y conversar sin trabarte' },
  { id: 'travel', label: 'Para viajar', detail: 'Aeropuertos, hoteles, comida e imprevistos' },
  { id: 'fun', label: 'Por gusto', detail: 'Series, música, juegos y curiosidad' },
  { id: 'other', label: 'Otra razón', detail: 'Cuéntame cuál' },
];
