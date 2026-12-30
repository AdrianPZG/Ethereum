export type TutorId = 'maya' | 'oliver' | 'ruby';
export interface Tutor {
  id: TutorId; name: string; lang: string; accent: string; female: boolean; about: string;
}

export const TUTORS: Tutor[] = [
  { id: 'maya', name: 'Maya', lang: 'en-US', accent: 'Estados Unidos', female: true, about: 'Relajada y curiosa. Te va a preguntar por qué.' },
  { id: 'oliver', name: 'Oliver', lang: 'en-GB', accent: 'Reino Unido', female: false, about: 'Paciente y claro. Ideal si vas empezando.' },
  { id: 'ruby', name: 'Ruby', lang: 'en-AU', accent: 'Australia', female: true, about: 'Directa y con mucha energía.' },
];

export const tutorById = (id: TutorId) => TUTORS.find((t) => t.id === id) ?? TUTORS[0];
