import type { Level } from './levels';

export type ItemLevel = Exclude<Level, 'A0'>;
export interface PlacementItem {
  id: string;
  level: ItemLevel;
  /** Si existe, el tutor lo dice en voz alta y no se muestra escrito. */
  listen?: string;
  prompt: string;
  /** La primera opción es la correcta; en pantalla se reordenan. */
  options: string[];
}

const item = (id: string, level: ItemLevel, prompt: string, options: string[], listen?: string): PlacementItem =>
  ({ id, level, prompt, options, listen });

export const PLACEMENT_ITEMS: PlacementItem[] = [
  item('a1-1', 'A1', 'She ___ my sister.', ['is', 'are', 'am', 'be']),
  item('a1-2', 'A1', 'I ___ coffee every morning.', ['drink', 'drinks', 'drinking', 'to drink']),
  item('a1-3', 'A1', '¿Cómo se dice "Tengo 25 años"?', ['I am 25 years old', 'I have 25 years', 'I have 25 years old', 'My years are 25']),
  item('a1-4', 'A1', '¿A qué hora abre la tienda?', ['9:30', '9:13', '9:00', '10:30'], 'The store opens at nine thirty.'),
  item('a1-5', 'A1', '¿Dónde trabaja su hermano?', ['En un hospital', 'En un hotel', 'En una escuela', 'En casa'], 'My brother works in a hospital.'),
  item('a1-6', 'A1', 'There ___ two books on the table.', ['are', 'is', 'be', 'have']),

  item('a2-1', 'A2', 'Yesterday I ___ to the movies.', ['went', 'go', 'gone', 'was go']),
  item('a2-2', 'A2', 'This phone is ___ than mine.', ['cheaper', 'more cheap', 'cheapest', 'cheap']),
  item('a2-3', 'A2', 'We ___ dinner when you called.', ['were having', 'are having', 'have', 'has had']),
  item('a2-4', 'A2', '¿Cómo llegó al final?', ['En taxi', 'En autobús', 'Caminando', 'No llegó'], 'I was going to take the bus, but it was raining, so I took a taxi.'),
  item('a2-5', 'A2', "You ___ eat in the library. It's not allowed.", ["can't", "don't have to", "needn't", 'may']),
  item('a2-6', 'A2', '¿Qué te está pidiendo?', ['Que le llames más tarde', 'Que comas con ella', 'Que entres a la reunión', 'Que esperes en la línea'], "Could you call me back after lunch? I'm in a meeting right now."),

  item('b1-1', 'B1', "I've lived here ___ 2019.", ['since', 'for', 'from', 'during']),
  item('b1-2', 'B1', 'If it rains tomorrow, we ___ at home.', ["'ll stay", 'stayed', 'would stay', 'had stayed']),
  item('b1-3', 'B1', 'The report ___ by Ana last week.', ['was written', 'wrote', 'has written', 'is writing']),
  item('b1-4', 'B1', "I'm looking forward to ___ you.", ['seeing', 'see', 'saw', 'be seeing']),
  item('b1-5', 'B1', '¿Qué pasó?', ['No llamó porque se quedó sin batería', 'Llamó cuando iba a casa', 'Perdió su teléfono', 'Va a llamar al llegar'], "I would've called you, but my phone died on the way home."),
  item('b1-6', 'B1', 'He asked me where I ___.', ['lived', 'did live', 'do live', 'living']),

  item('b2-1', 'B2', 'If I had known, I ___ you.', ['would have told', 'would tell', 'had told', 'will have told']),
  item('b2-2', 'B2', "She can't ___ at the meeting. She was with me all day.", ['have been', 'had been', 'being', 'to be']),
  item('b2-3', 'B2', "I'm used to ___ up early.", ['getting', 'get', 'got', 'have got']),
  item('b2-4', 'B2', '"The meeting was put off" quiere decir que la reunión…', ['se pospuso', 'se adelantó', 'terminó antes', 'se hizo en línea']),
  item('b2-5', 'B2', '¿Qué opina de la película?', ['Le gustó menos de lo que esperaba', 'No le gustó nada', 'Superó lo que esperaba', 'No la ha visto'], "It's not that I didn't like the movie, it's just that I expected more from it."),
  item('b2-6', 'B2', 'Despite ___ tired, he finished the race.', ['being', 'he was', 'be', 'of being']),

  item('c1-1', 'C1', 'Hardly ___ sat down when the phone rang.', ['had I', 'I had', 'did I', 'I have']),
  item('c1-2', 'C1', "It's high time we ___ a decision.", ['made', 'make', 'will make', 'have made']),
  item('c1-3', 'C1', 'The proposal, ___ merits are debatable, was approved.', ['whose', 'which', 'that', 'of whom']),
  item('c1-4', 'C1', '"He\'s a bit of a loose cannon" describe a alguien que…', ['es impredecible y puede causar problemas', 'trabaja muy rápido', 'siempre dice la verdad', 'se distrae con facilidad']),
  item('c1-5', 'C1', '¿Qué pasó con el trato?', ['Se salvó gracias a ella', 'Se cayó por culpa de ella', 'Se cayó aunque ella ayudó', 'Todavía no se decide'], "Had it not been for her intervention, the deal would've fallen through."),
  item('c1-6', 'C1', 'She spoke so quietly that she was ___ audible.', ['barely', 'hard', 'strongly', 'mere']),
];
