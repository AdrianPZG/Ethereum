import type { SceneId } from '../components/BeadIcon';
import { bandOf, type Band, type Level } from './levels';
import type { GoalId, Topic } from './goals';

export interface Phrase { en: string; es: string }
export interface Turn {
  /** Lo que dice el tutor y su traducción. */
  say: Phrase;
  /** Qué debe lograr el alumno, en español, sin darle la respuesta. */
  task: string;
  /** Pistas de que la respuesta va al tema. Vacío: se acepta cualquiera. */
  expect: string[];
  /** Una forma natural de responder. */
  model: string;
}
export interface Scenario {
  id: string; topic: Topic; band: Band; scene: SceneId;
  title: string; phrases: Phrase[]; turns: Turn[]; bye: Phrase;
}

const p = (en: string, es: string): Phrase => ({ en, es });
const t = (en: string, es: string, task: string, expect: string, model: string): Turn =>
  ({ say: p(en, es), task, expect: expect ? expect.split(' ') : [], model });

export const SCENARIOS: Scenario[] = [
  // --- Básico -----------------------------------------------------------------
  {
    id: 'friends-basic', topic: 'friends', band: 'basic', scene: 'park', title: 'Conoce a alguien',
    phrases: [p('Nice to meet you.', 'Mucho gusto.'), p("I'm from Mexico.", 'Soy de México.'), p('I like music.', 'Me gusta la música.')],
    turns: [
      t("Hi! I don't think we've met. What's your name?", 'Hola, creo que no nos conocemos. ¿Cómo te llamas?', 'Saluda y di tu nombre', '', "Hi! My name is Adrian. Nice to meet you."),
      t('Nice to meet you! Where are you from?', 'Mucho gusto. ¿De dónde eres?', 'Di de dónde eres', 'from mexico live city born', "I'm from Mexico."),
      t('Cool! What do you like to do on weekends?', 'Qué bien. ¿Qué te gusta hacer los fines de semana?', 'Di algo que te gusta hacer', 'like love play go watch read sleep listen enjoy music eat', 'I like to listen to music and see my friends.'),
      t('That sounds fun. Do you want to get a coffee?', 'Suena divertido. ¿Quieres ir por un café?', 'Acepta o rechaza con amabilidad', 'yes no sure sorry okay thanks thank love like can great', 'Sure, that sounds great!'),
    ],
    bye: p('Great talking to you. See you soon!', 'Fue un gusto platicar. ¡Nos vemos pronto!'),
  },
  {
    id: 'travel-basic', topic: 'travel', band: 'basic', scene: 'cafe', title: 'Pide algo en un café',
    phrases: [p('I would like a coffee, please.', 'Quisiera un café, por favor.'), p('How much is it?', '¿Cuánto cuesta?'), p('Can I pay by card?', '¿Puedo pagar con tarjeta?')],
    turns: [
      t('Good morning! What can I get you?', 'Buenos días. ¿Qué te sirvo?', 'Pide algo de tomar', 'coffee tea water like want have juice chocolate latte please get', 'I would like a coffee, please.'),
      t('Sure. Anything to eat?', 'Claro. ¿Algo de comer?', 'Pide algo de comer o di que no', 'yes no just sandwich cake bread cookie like have thanks please want', 'Yes, a sandwich, please.'),
      t('Is that for here or to go?', '¿Es para comer aquí o para llevar?', 'Elige una opción', 'here go take', 'For here, please.'),
      t("That's eight dollars. How would you like to pay?", 'Son ocho dólares. ¿Cómo quieres pagar?', 'Di cómo vas a pagar', 'card cash pay phone', 'Can I pay by card?'),
    ],
    bye: p('Here you go. Enjoy!', 'Aquí tienes. ¡Que lo disfrutes!'),
  },
  {
    id: 'work-basic', topic: 'work', band: 'basic', scene: 'office', title: 'Tu primer día',
    phrases: [p('Today is my first day.', 'Hoy es mi primer día.'), p('I work with data.', 'Trabajo con datos.'), p('Can you help me, please?', '¿Me puedes ayudar, por favor?')],
    turns: [
      t('Hello, welcome to the team! What is your name?', 'Hola, te damos la bienvenida al equipo. ¿Cómo te llamas?', 'Preséntate', '', 'Hello! My name is Adrian. Today is my first day.'),
      t('What do you do here?', '¿A qué te dedicas aquí?', 'Di cuál es tu trabajo', 'work am i\'m analyst intern engineer data help study job', "I'm an intern. I work with data."),
      t('Do you need anything for your desk?', '¿Necesitas algo para tu escritorio?', 'Pide algo o di que estás bien', 'need yes no computer chair pen thanks fine have want can', 'Yes, I need a computer, please.'),
      t('No problem. Do you have any questions?', 'Sin problema. ¿Tienes preguntas?', 'Haz una pregunta', 'where what when who how is can no do', 'Yes. Where is the meeting room?'),
    ],
    bye: p("Good question. Come on, I'll show you around.", 'Buena pregunta. Ven, te enseño el lugar.'),
  },
  {
    id: 'interview-basic', topic: 'interview', band: 'basic', scene: 'office', title: 'Preséntate en una entrevista',
    phrases: [p('Thank you for your time.', 'Gracias por su tiempo.'), p('I am a hard worker.', 'Soy una persona trabajadora.'), p('I want to learn.', 'Quiero aprender.')],
    turns: [
      t('Good morning. Please, tell me your name.', 'Buenos días. Por favor, dime tu nombre.', 'Saluda y di tu nombre completo', '', 'Good morning. My name is Adrian Perez.'),
      t('Are you a student, or do you work?', '¿Estudias o trabajas?', 'Di si estudias, trabajas o ambas', 'student study work both am i\'m job', 'I am a student, and I work too.'),
      t('What are you good at?', '¿En qué eres bueno?', 'Menciona una habilidad', 'good can am i\'m know work computers math', "I'm good at working with numbers."),
      t('Why do you want this job?', '¿Por qué quieres este trabajo?', 'Da una razón', 'because want like need learn love', 'I want to learn and help the team.'),
    ],
    bye: p('Thank you. We will call you soon.', 'Gracias. Te llamaremos pronto.'),
  },
  {
    id: 'fun-basic', topic: 'fun', band: 'basic', scene: 'livingroom', title: 'Elige una película',
    phrases: [p("Let's watch a movie.", 'Veamos una película.'), p('I love funny movies.', 'Me encantan las películas chistosas.'), p("I don't like horror movies.", 'No me gustan las de terror.')],
    turns: [
      t('Movie night! What kind of movies do you like?', 'Noche de películas. ¿Qué tipo de películas te gustan?', 'Di qué películas te gustan', 'like love movies funny action horror comedy romantic', 'I like funny movies.'),
      t("What's your favorite movie?", '¿Cuál es tu película favorita?', 'Di cuál es', '', 'My favorite movie is about space.'),
      t('Do you want popcorn or pizza?', '¿Quieres palomitas o pizza?', 'Elige una opción', 'popcorn pizza both want no please', 'Popcorn, please.'),
      t('Great. Do you want subtitles?', 'Muy bien. ¿Quieres subtítulos?', 'Responde y di en qué idioma', 'yes no english spanish please subtitles', 'Yes, in English, please.'),
    ],
    bye: p("Perfect. Sit down, it's starting!", 'Perfecto. Siéntate, ¡ya va a empezar!'),
  },
  // --- Intermedio -------------------------------------------------------------
  {
    id: 'work-middle', topic: 'work', band: 'middle', scene: 'call', title: 'Da un avance del proyecto',
    phrases: [p("I've finished the first part.", 'Ya terminé la primera parte.'), p("I'm still working on the report.", 'Sigo trabajando en el reporte.'), p('Could you send me the file?', '¿Podrías enviarme el archivo?')],
    turns: [
      t("Hi! Thanks for joining the call. What have you been working on this week?", 'Hola, gracias por conectarte. ¿En qué has trabajado esta semana?', 'Cuenta en qué trabajaste', 'work worked working finished project report made been data started', "I've been working on the sales report."),
      t('Did you run into any problems?', '¿Tuviste algún problema?', 'Cuenta un problema o di que todo va bien', 'problem yes no but had couldn\'t file data difficult missing', "Yes, some of the data was missing, but I've fixed it."),
      t('I see. When do you think it will be ready?', 'Entiendo. ¿Cuándo crees que esté listo?', 'Da una fecha', 'will ready monday tuesday wednesday thursday friday tomorrow week day finish think today', 'I think it will be ready by Friday.'),
      t('Is there anything you need from me?', '¿Necesitas algo de mi parte?', 'Pide algo con cortesía', 'could can need send would please no help', 'Could you send me the latest file, please?'),
    ],
    bye: p("Got it. I'll take care of that. Good work!", 'Anotado. Yo me encargo. ¡Buen trabajo!'),
  },
  {
    id: 'interview-middle', topic: 'interview', band: 'middle', scene: 'office', title: 'Habla de tu experiencia',
    phrases: [p("I've worked on several projects.", 'He trabajado en varios proyectos.'), p('I learned how to solve problems.', 'Aprendí a resolver problemas.'), p('I work well under pressure.', 'Trabajo bien bajo presión.')],
    turns: [
      t('Thanks for coming in. Could you tell me a bit about yourself?', 'Gracias por venir. ¿Me cuentas un poco sobre ti?', 'Habla de tus estudios y tu trabajo', 'am i\'m study studying work working student experience degree have', "I'm studying computer science, and I work as a data analysis intern."),
      t('What project are you most proud of?', '¿De qué proyecto te sientes más orgulloso?', 'Describe un proyecto', 'project made built created worked proud developed was team', "I'm proud of a dashboard I built for my team."),
      t('Tell me about a mistake you made and what you learned.', 'Cuéntame de un error que cometiste y qué aprendiste.', 'Cuenta un error y qué aprendiste', 'learned mistake forgot was now didn\'t made wrong once', 'Once I sent the wrong file. I learned to check everything twice.'),
      t('Do you have any questions for me?', '¿Tienes alguna pregunta para mí?', 'Haz una pregunta sobre el puesto', 'what how when who is are would could do', 'What would my first month look like?'),
    ],
    bye: p("That's a great question to end on. We'll be in touch.", 'Una gran pregunta para terminar. Estaremos en contacto.'),
  },
  {
    id: 'friends-middle', topic: 'friends', band: 'middle', scene: 'cafe', title: 'Ponte al día con un amigo',
    phrases: [p("I haven't seen you in ages!", '¡Hace siglos que no te veo!'), p("I've been really busy lately.", 'He estado muy ocupado últimamente.'), p('We should hang out more often.', 'Deberíamos vernos más seguido.')],
    turns: [
      t("Hey, long time no see! What have you been up to?", 'Hey, cuánto tiempo. ¿Qué has estado haciendo?', 'Cuenta qué has hecho últimamente', 'been have work working studying busy started was went', "I've been really busy with school and work."),
      t('Tell me something good that happened to you recently.', 'Cuéntame algo bueno que te haya pasado hace poco.', 'Cuenta una anécdota en pasado', 'was went got had met last found bought finished started', 'Last month I went to a concert with my sister.'),
      t('Nice! How was it?', 'Qué bien. ¿Qué tal estuvo?', 'Describe cómo fue', 'was it amazing great good fun loved because really', 'It was amazing. The band played for three hours.'),
      t("We should do something next weekend. Any ideas?", 'Deberíamos hacer algo el próximo fin. ¿Ideas?', 'Propón un plan', 'could should let\'s maybe about want go would watch', 'We could go hiking if the weather is nice.'),
    ],
    bye: p("I'm in! Text me later.", '¡Le entro! Escríbeme al rato.'),
  },
  {
    id: 'travel-middle', topic: 'travel', band: 'middle', scene: 'airport', title: 'Perdieron tu maleta',
    phrases: [p("My suitcase hasn't arrived.", 'Mi maleta no ha llegado.'), p("I'm staying at a hotel downtown.", 'Me hospedo en un hotel del centro.'), p('How long will it take?', '¿Cuánto va a tardar?')],
    turns: [
      t('Hello, how can I help you?', 'Hola, ¿en qué te ayudo?', 'Explica que tu maleta no llegó', 'suitcase luggage bag lost arrived missing can\'t find baggage', "My suitcase hasn't arrived. I was on the flight from Mexico City."),
      t("I'm sorry about that. What does it look like?", 'Lo lamento. ¿Cómo es?', 'Describe tu maleta', 'is it has black blue red big small wheels color green gray', "It's a big black suitcase with a red ribbon."),
      t("Thank you. Where can we deliver it?", 'Gracias. ¿A dónde la enviamos?', 'Di dónde te hospedas', 'hotel staying at address street downtown house apartment', "I'm staying at a hotel downtown."),
      t('It should arrive tomorrow. Is there anything you need tonight?', 'Debería llegar mañana. ¿Necesitas algo para esta noche?', 'Pide lo que necesitas o pregunta algo', 'need could can have toothbrush clothes yes no would how medicine', 'Could I get some basic things, like a toothbrush?'),
    ],
    bye: p("Of course. Here's a kit, and we'll call you as soon as it arrives.", 'Claro. Aquí tienes un kit, y te llamamos en cuanto llegue.'),
  },
  {
    id: 'fun-middle', topic: 'fun', band: 'middle', scene: 'livingroom', title: 'Recomienda una serie',
    phrases: [p("It's about a group of friends.", 'Trata de un grupo de amigos.'), p("I couldn't stop watching it.", 'No podía dejar de verla.'), p("Don't tell me the ending!", '¡No me cuentes el final!')],
    turns: [
      t("I need a new show to watch. What do you recommend?", 'Necesito una serie nueva. ¿Qué me recomiendas?', 'Recomienda una serie', '', 'You should watch a show about a chef in Chicago.'),
      t("I haven't heard of it. What's it about?", 'No la conozco. ¿De qué trata?', 'Cuenta de qué trata sin arruinar el final', 'about it is who when man woman people group family story', "It's about a man who takes over his family's restaurant."),
      t('What did you like most about it?', '¿Qué fue lo que más te gustó?', 'Da tu opinión', 'liked loved like characters story because music actors funny was the', 'I loved the characters because they feel real.'),
      t('Is there anything you would change?', '¿Hay algo que cambiarías?', 'Critica algo', 'would change ending no think longer shorter too', "I'd make the last season shorter."),
    ],
    bye: p("You've convinced me. I'm starting it tonight!", 'Me convenciste. ¡Empiezo hoy en la noche!'),
  },
  // --- Avanzado ---------------------------------------------------------------
  {
    id: 'work-high', topic: 'work', band: 'high', scene: 'call', title: 'Defiende una idea ante el equipo',
    phrases: [p('I see your point, but I have some concerns.', 'Entiendo tu punto, pero tengo algunas dudas.'), p("Let's weigh up the pros and cons.", 'Sopesemos los pros y los contras.'), p('It would save us time in the long run.', 'A la larga nos ahorraría tiempo.')],
    turns: [
      t("You mentioned you'd like to automate part of the process. Walk us through your idea.", 'Mencionaste que quieres automatizar parte del proceso. Explícanos tu idea.', 'Presenta tu propuesta', '', "I'd like to automate the weekly report, since we spend hours putting it together by hand."),
      t("Honestly, I'm not convinced. We've always done it this way and it works.", 'La verdad, no me convence. Siempre lo hemos hecho así y funciona.', 'Reconoce su punto y responde', 'but however although see understand point while would even', "I see your point, but we'd catch mistakes much earlier if it were automated."),
      t('What would happen if the system failed?', '¿Qué pasaría si el sistema fallara?', 'Plantea un plan alternativo', 'would could if case backup fail manual always might', "If it failed, we could always go back to the manual version for a day."),
      t('Fair enough. What do you need to get started?', 'De acuerdo. ¿Qué necesitas para empezar?', 'Negocia recursos y tiempo', 'need would weeks time two access month person support', "I'd need two weeks and access to the database."),
    ],
    bye: p("All right, you've got two weeks. Let's see how it goes.", 'Muy bien, tienes dos semanas. Veamos cómo sale.'),
  },
  {
    id: 'interview-high', topic: 'interview', band: 'high', scene: 'office', title: 'Negocia una oferta',
    phrases: [p("I'm thrilled about the offer.", 'Me emociona mucho la oferta.'), p('Is there any room for negotiation?', '¿Hay margen para negociar?'), p("I'd like to think it over.", 'Me gustaría pensarlo.')],
    turns: [
      t("We'd love to have you on board. What do you make of the offer?", 'Nos encantaría tenerte con nosotros. ¿Qué te parece la oferta?', 'Agradece y abre la negociación', 'thank thanks offer thrilled excited however but salary would appreciate', "Thank you, I'm thrilled about it. That said, I was hoping to discuss the salary."),
      t('What did you have in mind?', '¿Qué tenías pensado?', 'Haz una petición y justifícala', 'given based experience would think market percent believe skills considering', "Given my experience, I'd feel comfortable with something ten percent higher."),
      t("That's above our budget. Would anything else make a difference?", 'Eso rebasa nuestro presupuesto. ¿Algo más haría la diferencia?', 'Propón una alternativa', 'remote days home training vacation flexible bonus would could maybe if hours', "Working from home a few days a week would make a real difference."),
      t("I think we can work with that. When could you let us know?", 'Creo que se puede. ¿Cuándo nos confirmarías?', 'Pide tiempo y da una fecha', 'by would could week friday monday think let days tomorrow', "I'd like to think it over. Could I let you know by Friday?"),
    ],
    bye: p("Friday works. I hope we'll be working together soon.", 'El viernes está bien. Espero que pronto trabajemos juntos.'),
  },
  {
    id: 'friends-high', topic: 'friends', band: 'high', scene: 'park', title: 'Debate con un amigo',
    phrases: [p("I couldn't agree more.", 'No podría estar más de acuerdo.'), p("That's not how I see it.", 'Yo no lo veo así.'), p('It depends on how you look at it.', 'Depende de cómo lo mires.')],
    turns: [
      t("I've been thinking about quitting social media altogether. Would you ever do it?", 'He pensado en dejar las redes por completo. ¿Tú lo harías?', 'Da tu postura', 'would think i\'d wouldn\'t because probably never already could', "I'd probably miss it at first, but I think I'd feel better."),
      t("But then you'd lose touch with everyone, wouldn't you?", 'Pero perderías el contacto con todos, ¿no?', 'Responde a la objeción', 'not would could still real people friends call necessarily but', "Not necessarily. The people who matter would still call me."),
      t('Do you think our generation is lonelier than previous ones?', '¿Crees que nuestra generación está más sola que las anteriores?', 'Argumenta con un ejemplo', 'think because example although more lonelier less people while but', "In some ways, yes. We're always connected, yet we rarely talk face to face."),
      t("So what's one thing you'd change if it were up to you?", 'Y si dependiera de ti, ¿qué cambiarías?', 'Plantea una situación hipotética', 'would i\'d if make change could', "If it were up to me, I'd ban phones from the dinner table."),
    ],
    bye: p("You've given me a lot to think about. Same time next week?", 'Me dejaste pensando. ¿Misma hora la próxima semana?'),
  },
  {
    id: 'travel-high', topic: 'travel', band: 'high', scene: 'airport', title: 'Reclama por un vuelo cancelado',
    phrases: [p("I'm afraid that's not acceptable.", 'Me temo que eso no es aceptable.'), p('I was told I would be rebooked.', 'Me dijeron que me cambiarían de vuelo.'), p("I'd like to speak to a supervisor.", 'Quisiera hablar con un supervisor.')],
    turns: [
      t("I'm afraid your flight has been cancelled. How can I help?", 'Me temo que cancelaron tu vuelo. ¿Cómo te ayudo?', 'Explica tu situación y qué necesitas', 'need flight get have connection meeting tomorrow could because rebook', "I have a wedding tomorrow, so I need to be on the next available flight."),
      t('The next flight with seats leaves in two days.', 'El próximo vuelo con lugares sale en dos días.', 'Rechaza y pide otra opción', 'other another airline afraid could isn\'t there acceptable would alternative any', "I'm afraid that's too late. Could you put me on another airline?"),
      t("I'd have to check whether that's possible. Have you been offered a hotel?", 'Tendría que revisar si es posible. ¿Ya te ofrecieron hotel?', 'Cuenta lo que te dijeron', 'told said no yes offered was haven\'t nobody they', "No, nobody told me anything about a hotel."),
      t("I do apologize. I can offer you a seat tonight with a connection, plus a voucher.", 'Te ofrezco una disculpa. Puedo darte un asiento hoy con escala, más un vale.', 'Acepta con condiciones', 'would if take fine long as accept provided arrive thank okay', "I'll take it, as long as I get there before noon."),
    ],
    bye: p("You'll land at ten. Here's your boarding pass, and thank you for your patience.", 'Aterrizas a las diez. Aquí está tu pase, y gracias por tu paciencia.'),
  },
  {
    id: 'fun-high', topic: 'fun', band: 'high', scene: 'livingroom', title: 'Analiza una historia',
    phrases: [p('The plot twist caught me off guard.', 'El giro me tomó por sorpresa.'), p("It's open to interpretation.", 'Está abierto a interpretación.'), p('It left a lot to be desired.', 'Dejó mucho que desear.')],
    turns: [
      t('What story, from a book, a game or a film, has stayed with you the longest?', '¿Qué historia, de un libro, juego o película, se te ha quedado más tiempo?', 'Elige una y presenta el contexto', '', "There's a game about a lonely traveler that I still think about."),
      t('What makes it so memorable?', '¿Qué la hace tan memorable?', 'Analiza por qué funciona', 'because way makes how the feel characters story it', "It's the way it makes you care about someone who never says a word."),
      t("Some people would say it's overrated. How would you respond?", 'Hay quien diría que está sobrevalorada. ¿Qué responderías?', 'Defiende tu opinión', 'would say but understand maybe although think while depends even', "I understand why, but I think they might be expecting more action."),
      t('If you could rewrite the ending, what would you do?', 'Si pudieras reescribir el final, ¿qué harías?', 'Usa una situación hipotética', 'would i\'d wouldn\'t leave change have make could', "I'd leave it open, so that each person could imagine what happened."),
    ],
    bye: p("I love that. Now I have to go back and see it for myself.", 'Me encanta. Ahora tengo que ir a verla yo.'),
  },
];

/** Escenarios del nivel, con el objetivo del usuario primero. */
export function scenariosFor(level: Level, goal: GoalId): Scenario[] {
  const inBand = SCENARIOS.filter((s) => s.band === bandOf(level));
  return [...inBand].sort((a, b) => Number(b.topic === goal) - Number(a.topic === goal));
}
