import { useState } from 'react';
import { TutorOrb } from '../components/TutorOrb';
import { GOALS, type GoalId } from '../data/goals';
import { LEVEL_INFO, type Level } from '../data/levels';
import { PLACEMENT_ITEMS } from '../data/placement';
import { TUTORS, type TutorId } from '../data/tutors';
import { type Answer, isDone, levelFrom, MIN_ITEMS, nextItem, shuffledOptions } from '../lib/placement';
import { canSpeak, speak, stopSpeaking } from '../lib/speech';
import type { Profile } from '../lib/store';

type Step = 'goal' | 'start' | 'test' | 'tutor';
const BANK = canSpeak ? PLACEMENT_ITEMS : PLACEMENT_ITEMS.filter((i) => !i.listen);

export function Onboarding({ firstName, onDone }: { firstName: string; onDone(profile: Profile): void }) {
  const [step, setStep] = useState<Step>('goal');
  const [goal, setGoal] = useState<GoalId | null>(null);
  const [note, setNote] = useState('');
  const [level, setLevel] = useState<Level>('A0');

  if (step === 'goal') return <Goal {...{ goal, setGoal, note, setNote }} onNext={() => setStep('start')} />;
  if (step === 'start') {
    return (
      <Shell tutor="oliver" title="¿Desde dónde empezamos?">
        <p className="lead">La prueba se ajusta a lo que respondes. Son 14 preguntas como máximo y algunas se escuchan, así que sube el volumen.</p>
        <div className="actions">
          <button className="btn btn-main" onClick={() => setStep('test')}>Hacer la prueba</button>
          <button className="btn" onClick={() => { setLevel('A0'); setStep('tutor'); }}>Empezar desde cero</button>
        </div>
      </Shell>
    );
  }
  if (step === 'test') return <Test onDone={(l) => { setLevel(l); setStep('tutor'); }} />;
  return <ChooseTutor level={level} firstName={firstName} onDone={(tutor, name) => onDone({ name, tutor, level, goal: goal!, goalNote: note.trim() })} />;
}

function Shell({ tutor, title, speaking, children }: { tutor: TutorId; title: string; speaking?: boolean; children: React.ReactNode }) {
  return (
    <main className="onboard">
      <div className="onboard-stage"><TutorOrb id={tutor} mood={speaking ? 'speaking' : 'idle'} ribbons /></div>
      <section className="onboard-body"><h1>{title}</h1>{children}</section>
    </main>
  );
}

function Goal({ goal, setGoal, note, setNote, onNext }: {
  goal: GoalId | null; setGoal(g: GoalId): void; note: string; setNote(s: string): void; onNext(): void;
}) {
  return (
    <Shell tutor="maya" title="Aquí el inglés se aprende hablando. ¿Para qué lo quieres?">
      <div className="choices" role="radiogroup" aria-label="Tu objetivo">
        {GOALS.map((g) => (
          <button key={g.id} role="radio" aria-checked={goal === g.id} className="choice" onClick={() => setGoal(g.id)}>
            <strong>{g.label}</strong><span>{g.detail}</span>
          </button>
        ))}
      </div>
      {goal === 'other' && (
        <label className="field">¿Cuál es tu razón?
          <input value={note} onChange={(e) => setNote(e.target.value)} maxLength={120} autoFocus />
        </label>
      )}
      <button className="btn btn-main" disabled={!goal || (goal === 'other' && !note.trim())} onClick={onNext}>Continuar</button>
    </Shell>
  );
}

function Test({ onDone }: { onDone(level: Level): void }) {
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [speaking, setSpeaking] = useState(false);
  const item = nextItem(answers, BANK)!;

  const answer = (option: string | null) => {
    stopSpeaking();
    setSpeaking(false);
    const next = [...answers, { item, correct: option === item.options[0] }];
    if (isDone(next) || !nextItem(next, BANK)) onDone(levelFrom(next));
    else setAnswers(next);
  };
  const play = async () => {
    setSpeaking(true);
    await speak(item.listen!, { lang: 'en-US', female: true, rate: 0.95 });
    setSpeaking(false);
  };

  return (
    <Shell tutor="maya" speaking={speaking} title={item.prompt.replace('___', '_____')}>
      {item.listen && <button className="btn btn-listen" onClick={play}>{speaking ? 'Escuchando…' : 'Escuchar a Maya'}</button>}
      <div className="choices" key={item.id}>
        {shuffledOptions(item).map((o) => <button key={o} className="choice" onClick={() => answer(o)}><strong>{o}</strong></button>)}
      </div>
      <button className="link" onClick={() => answer(null)}>No lo sé</button>
      <p className="note">Pregunta {answers.length + 1}{answers.length + 1 > MIN_ITEMS ? '. Ya casi: estoy afinando tu nivel.' : ''}</p>
    </Shell>
  );
}

function ChooseTutor({ level, firstName, onDone }: { level: Level; firstName: string; onDone(tutor: TutorId, name: string): void }) {
  const [tutor, setTutor] = useState<TutorId>('maya');
  const [name, setName] = useState(firstName);
  const [talking, setTalking] = useState<TutorId | null>(null);
  const info = LEVEL_INFO[level];

  const choose = async (id: TutorId) => {
    const t = TUTORS.find((x) => x.id === id)!;
    setTutor(id); setTalking(id);
    await speak(`Hi, I'm ${t.name}. Let's talk!`, t);
    setTalking((now) => (now === id ? null : now));
  };

  return (
    <main className="tutors">
      <h1>{level === 'A0' ? 'Empezamos desde cero' : `Tu nivel es ${level}, ${info.name.toLowerCase()}`}</h1>
      <p className="lead">{info.can} Elige con quién quieres practicar; toca a cada tutor para oír su acento.</p>
      <div className="tutor-row" role="radiogroup" aria-label="Tu tutor">
        {TUTORS.map((t) => (
          <button key={t.id} role="radio" aria-checked={tutor === t.id} className="tutor" onClick={() => choose(t.id)}>
            <div className="tutor-orb"><TutorOrb id={t.id} mood={talking === t.id ? 'speaking' : tutor === t.id ? 'happy' : 'idle'} /></div>
            <strong>{t.name}</strong><span>{t.accent}</span><p>{t.about}</p>
          </button>
        ))}
      </div>
      <form className="finish" onSubmit={(e) => { e.preventDefault(); if (name.trim()) { stopSpeaking(); onDone(tutor, name.trim()); } }}>
        <label className="field">¿Cómo te llamas?
          <input value={name} onChange={(e) => setName(e.target.value)} maxLength={30} autoComplete="given-name" />
        </label>
        <button className="btn btn-main" disabled={!name.trim()}>Empezar</button>
      </form>
      <p className="note">Tu avance se guarda solo en este navegador. Para reconocer tu voz, Chrome y Edge pueden enviar el audio a sus servidores.</p>
    </main>
  );
}
