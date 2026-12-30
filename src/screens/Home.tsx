import { Scene } from '../components/Scene';
import { TutorOrb } from '../components/TutorOrb';
import { GOALS } from '../data/goals';
import { LEVEL_INFO } from '../data/levels';
import { type Scenario, scenariosFor } from '../data/scenarios';
import { tutorById } from '../data/tutors';
import { frequentMistakes, hardWords } from '../lib/review';
import { speak } from '../lib/speech';
import type { Saved } from '../lib/store';
import { currentStreak, dayKey, weekOf } from '../lib/streak';

const DAYS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
const DAY_NAMES = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];

export function Home({ saved, contact, onStart, onReset, onLeave }: {
  saved: Saved; contact: string | null; onStart(s: Scenario): void; onReset(): void; onLeave(): void;
}) {
  const profile = saved.profile!;
  const tutor = tutorById(profile.tutor);
  const scenarios = scenariosFor(profile.level, profile.goal);
  const today = new Date();
  const streak = currentStreak(saved.days, today);
  const doneToday = saved.days.includes(dayKey(today));
  const next = scenarios.find((s) => !saved.completed.includes(s.id)) ?? scenarios[0];
  const words = hardWords(saved.events);
  const mistakes = frequentMistakes(saved.events);
  const goal = GOALS.find((g) => g.id === profile.goal)!;
  const minutes = Math.round(saved.secondsSpoken / 60);

  return (
    <main className="home">
      <header className="top">
        <strong className="brand">Ethereum</strong>
        <p>Nivel {profile.level}, {LEVEL_INFO[profile.level].name.toLowerCase()}. {profile.goal === 'other' ? profile.goalNote : goal.label}.</p>
        <button className="link" onClick={onReset}>Cambiar nivel u objetivo</button>
      </header>

      <section className="today">
        <TutorOrb id={tutor.id} mood={doneToday ? 'happy' : 'idle'} ribbons hero />
        <div className="today-text">
          <h1>{doneToday ? `Ya hablaste hoy, ${profile.name}.` : `Hola, ${profile.name}. Hoy toca hablar.`}</h1>
          <p className="lead">{next.title}. {tutor.name} te espera con {next.phrases.length} frases y una conversación.</p>
          <button className="btn btn-main" onClick={() => onStart(next)}>{doneToday ? 'Otra conversación' : 'Empezar'}</button>
        </div>
      </section>

      <section className="week" aria-label="Tu racha">
        <h2>{streak === 0 ? 'Tu racha empieza hoy' : streak === 1 ? '1 día hablando' : `${streak} días seguidos hablando`}</h2>
        <ol>
          {weekOf(today).map((d, i) => {
            const done = saved.days.includes(dayKey(d));
            const isToday = dayKey(d) === dayKey(today);
            return <li key={i} className={`${done ? 'done' : ''} ${isToday ? 'is-today' : ''}`} aria-label={`${DAY_NAMES[i]}${done ? ', practicaste' : ''}`}><i />{DAYS[i]}</li>;
          })}
        </ol>
        {saved.secondsSpoken > 0 && <p>{minutes < 1 ? 'Llevas menos de un minuto' : `Llevas ${minutes} ${minutes === 1 ? 'minuto' : 'minutos'}`} de voz en inglés.</p>}
      </section>

      {(words.length > 0 || mistakes.length > 0) && (
        <section className="polish">
          <h2>Lo que más te cuesta</h2>
          {words.length > 0 && <div className="chips">
            {words.map((w) => <button key={w.word} lang="en" title={w.phrase} onClick={() => speak(w.phrase, { ...tutor, rate: 0.8 })}>{w.word === 'i' ? 'I' : w.word}</button>)}
          </div>}
          {words.length > 0 && <p className="note">Toca una palabra para oírla en su frase.</p>}
          {mistakes.length > 0 && <ul className="fixes">{mistakes.map((m) => <li key={m.rule}><del lang="en">{m.before}</del> <ins lang="en">{m.after}</ins><p>{m.why}</p></li>)}</ul>}
        </section>
      )}

      <section>
        <h2>Conversaciones de tu nivel</h2>
        <div className="scenes">
          {scenarios.map((s) => (
            <button key={s.id} className="scene-card" onClick={() => onStart(s)}>
              <Scene id={s.scene} /><strong>{s.title}</strong>
              {saved.completed.includes(s.id) && <span>Completada</span>}
            </button>
          ))}
        </div>
      </section>

      <footer className="account">
        <p>{contact ? `Entraste como ${contact}. Tu avance se guarda en este navegador.` : 'Estás probando sin cuenta.'}</p>
        <button className="link" onClick={onLeave}>{contact ? 'Cerrar sesión' : 'Ir a la entrada'}</button>
      </footer>
    </main>
  );
}
