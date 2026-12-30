import { useEffect, useRef, useState } from 'react';
import { SpeakInput } from '../components/SpeakInput';
import { type Mood, TutorOrb } from '../components/TutorOrb';
import type { Level } from '../data/levels';
import type { Phrase, Scenario } from '../data/scenarios';
import type { Tutor } from '../data/tutors';
import { correct, type CorrectionResult } from '../lib/correct';
import { matchPhrase, type MatchResult } from '../lib/match';
import { type Heard, speak, stopSpeaking } from '../lib/speech';
import type { PracticeEvent, SessionResult } from '../lib/store';
import { toWords } from '../lib/text';

const RATE: Record<Level, number> = { A0: 0.8, A1: 0.85, A2: 0.9, B1: 0.95, B2: 1, C1: 1.05 };

interface Reply { said: string; result: CorrectionResult; onTopic: boolean }

/** Una sesión: primero repites frases útiles y luego las usas en una conversación. */
export function Session({ scenario, tutor, level, onExit, onSave }: {
  scenario: Scenario; tutor: Tutor; level: Level; onExit(): void; onSave(r: SessionResult): void;
}) {
  const [started, setStarted] = useState(false);
  const [step, setStep] = useState(0);
  const [mood, setMood] = useState<Mood>('idle');
  const [match, setMatch] = useState<MatchResult | null>(null);
  const [reply, setReply] = useState<Reply | null>(null);
  const [retry, setRetry] = useState<MatchResult | null>(null);
  const [showText, setShowText] = useState(level === 'A0' || level === 'A1');
  const [showHelp, setShowHelp] = useState(false);
  const events = useRef<PracticeEvent[]>([]);
  const seconds = useRef(0);
  const spokenWords = useRef(0);
  const speakId = useRef(0);

  const nPhrases = scenario.phrases.length;
  const total = nPhrases + scenario.turns.length;
  const phase = step < nPhrases ? 'repeat' : step < total ? 'talk' : 'end';
  const turn = phase === 'talk' ? scenario.turns[step - nPhrases] : null;
  const line: Phrase = phase === 'repeat' ? scenario.phrases[step] : turn ? turn.say : scenario.bye;

  const say = async (text: string, slow = false) => {
    const id = ++speakId.current;
    setMood('speaking');
    await speak(text, { ...tutor, rate: RATE[level] * (slow ? 0.7 : 1) });
    if (id === speakId.current) setMood(phase === 'end' ? 'happy' : 'idle');
  };

  useEffect(() => {
    if (started) void say(line.en);
    // Solo al cambiar de paso: repetir la frase es decisión del alumno.
  }, [started, step]);
  useEffect(() => () => { speakId.current++; stopSpeaking(); }, []);

  // Se guarda al llegar al final, para no perder el día si se cierra la ventana.
  const stored = useRef(false);
  useEffect(() => {
    if (phase !== 'end' || stored.current) return;
    stored.current = true;
    onSave({ scenarioId: scenario.id, seconds: seconds.current, events: events.current });
  }, [phase, onSave, scenario.id]);

  const count = (heard: Heard) => {
    seconds.current += heard.seconds;
    spokenWords.current += toWords(heard.alternatives[0]).length;
  };
  const logWords = (m: MatchResult, phrase: string) => {
    for (const w of m.words) events.current.push({ kind: 'word', at: Date.now(), word: w.word, status: w.status, phrase });
  };
  const onListening = (on: boolean) => { speakId.current++; setMood(on ? 'listening' : 'idle'); };

  const onRepeat = (heard: Heard) => {
    count(heard);
    const m = matchPhrase(line.en, heard.alternatives);
    logWords(m, line.en);
    setMatch(m);
    if (m.understood) setMood('happy');
  };
  const onReply = (heard: Heard) => {
    count(heard);
    const said = heard.alternatives[0];
    const result = correct(said);
    for (const c of result.corrections) {
      events.current.push({ kind: 'mistake', at: Date.now(), rule: c.id, before: c.before, after: c.after, why: c.why });
    }
    const raw = said.toLowerCase().replace(/[’‘]/g, "'").split(/[^a-z0-9']+/);
    const heardWords = new Set([...raw, ...toWords(said)]);
    const onTopic = !turn!.expect.length || turn!.expect.some((w) => heardWords.has(w));
    setReply({ said, result, onTopic });
    if (onTopic && !result.corrections.length) setMood('happy');
  };
  const onRetry = (heard: Heard) => {
    count(heard);
    const m = matchPhrase(reply!.result.corrected, heard.alternatives);
    logWords(m, reply!.result.corrected);
    setRetry(m);
    if (m.understood) setMood('happy');
  };
  const next = () => {
    setMatch(null); setReply(null); setRetry(null); setShowHelp(false);
    setStep((s) => s + 1);
  };

  const stage = (
    <div className="stage">
      <TutorOrb id={tutor.id} mood={mood} title={tutor.name} ribbons />
      <p className="stage-name">{tutor.name}{mood === 'speaking' ? ' está hablando' : mood === 'listening' ? ' te escucha' : ''}</p>
    </div>
  );

  if (!started) {
    return (
      <main className="session">
        {stage}
        <section className="panel">
          <h1>{scenario.title}</h1>
          <p className="lead">Primero repites {nPhrases} frases con {tutor.name}. Después las usas en una conversación, con tus propias palabras.</p>
          <div className="actions">
            <button className="btn btn-main" onClick={() => setStarted(true)}>Empezar a hablar</button>
            <button className="btn" onClick={onExit}>Volver</button>
          </div>
        </section>
      </main>
    );
  }

  if (phase === 'end') {
    const mistakes = events.current.filter((e) => e.kind === 'mistake');
    return (
      <main className="session">
        {stage}
        <section className="panel">
          <p className="line" lang="en">{line.en}</p>
          <p className="translation">{line.es}</p>
          <h1>Terminaste la conversación</h1>
          <p className="lead">Dijiste {spokenWords.current} palabras en inglés{seconds.current >= 1 ? ` y hablaste ${Math.round(seconds.current)} segundos` : ''}.</p>
          {mistakes.length > 0 && <>
            <h2>Para recordar</h2>
            <ul className="fixes">{mistakes.map((m, i) => m.kind === 'mistake' && <li key={i}><Fix before={m.before} after={m.after} why={m.why} /></li>)}</ul>
          </>}
          <button className="btn btn-main" onClick={onExit}>Volver al inicio</button>
        </section>
      </main>
    );
  }

  const last = step === total - 1;
  return (
    <main className="session">
      {stage}
      <section className="panel">
        <header className="panel-top">
          <progress max={total} value={step} aria-label="Avance de la sesión" />
          <button className="link" onClick={onExit}>Salir</button>
        </header>

        {phase === 'repeat' ? <p className="task">Repite con {tutor.name}</p> : null}
        {phase === 'repeat' || showText || reply
          ? <><p className="line" lang="en">{line.en}</p>{(phase === 'repeat' || showHelp) && <p className="translation">{line.es}</p>}</>
          : <p className="line line-hidden">Escucha a {tutor.name}</p>}
        <div className="tools">
          <button className="btn btn-small" onClick={() => say(line.en)}>Oír otra vez</button>
          <button className="btn btn-small" onClick={() => say(line.en, true)}>Más lento</button>
          {phase === 'talk' && !showText && !reply && <button className="btn btn-small" onClick={() => setShowText(true)}>Ver el texto</button>}
        </div>

        {phase === 'repeat' && match && <Words match={match} />}
        {phase === 'repeat' && (
          match?.understood
            ? <div className="actions"><button className="btn btn-main" onClick={next}>Siguiente</button><button className="btn" onClick={() => setMatch(null)}>Decirla otra vez</button></div>
            : <><SpeakInput key={`r${step}`} lang={tutor.lang} label="Repetir" onHeard={onRepeat} onListening={onListening} />
              {match && <button className="link" onClick={next}>Seguir con otra</button>}</>
        )}

        {turn && !reply && <>
          <p className="task">Tu turno: {turn.task.charAt(0).toLowerCase() + turn.task.slice(1)}</p>
          <SpeakInput key={`t${step}`} lang={tutor.lang} label="Responder" onHeard={onReply} onListening={onListening} />
          {showHelp ? <p className="model">Podrías decir: <q lang="en">{turn.model}</q></p> : <button className="link" onClick={() => setShowHelp(true)}>Necesito ayuda</button>}
        </>}

        {turn && reply && <div className="feedback">
          <p className="said">Dijiste: <q lang="en">{reply.said}</q></p>
          {!reply.onTopic && <p className="note">No estoy seguro de que eso responda la pregunta. Puedes intentarlo otra vez o seguir.</p>}
          {reply.result.corrections.length > 0 ? <>
            <ul className="fixes">{reply.result.corrections.map((c, i) => <li key={i}><Fix {...c} /></li>)}</ul>
            <p className="better">Dilo así: <q lang="en">{reply.result.corrected}</q></p>
            {retry && <Words match={retry} />}
            {!retry?.understood && <SpeakInput key={`c${step}`} lang={tutor.lang} label="Decirlo corregido" onHeard={onRetry} onListening={onListening} />}
          </> : <p className="model">{reply.onTopic ? 'Se entendió. Otra forma de decirlo: ' : 'Por ejemplo: '}<q lang="en">{turn.model}</q></p>}
          <div className="actions">
            <button className="btn btn-main" onClick={next}>{last ? 'Terminar' : 'Seguir la conversación'}</button>
            <button className="btn" onClick={() => { setReply(null); setRetry(null); }}>Responder de nuevo</button>
            {reply.result.corrections.length > 0 && <button className="btn" onClick={() => say(reply.result.corrected)}>Oír la corrección</button>}
          </div>
        </div>}
      </section>
    </main>
  );
}

function Fix({ before, after, why }: { before: string; after: string; why: string }) {
  return <><del lang="en">{before}</del> <ins lang="en">{after}</ins><p>{why}</p></>;
}

const STATUS = { clear: 'clara', near: 'se entendió, pero sonó distinto', missed: 'no se oyó' };

const show = (word: string) => (word === 'i' ? 'I' : word);

function Words({ match }: { match: MatchResult }) {
  const near = match.words.filter((w) => w.status === 'near');
  const missed = match.words.filter((w) => w.status === 'missed');
  return (
    <div className="words-box" aria-live="polite">
      <p className="words" lang="en">
        {match.words.map((w, i) => <span key={i} className={`w-${w.status}`} title={STATUS[w.status]}>{show(w.word)}</span>)}
      </p>
      <p>{!match.understood ? 'Todavía no se entiende completa. Escúchala otra vez y repite.' : near.length || missed.length ? 'Se entendió. Puedes pulir esto:' : 'Se entendió todo, muy claro.'}</p>
      {(near.length > 0 || missed.length > 0) && <ul>
        {near.map((w, i) => <li key={`n${i}`}><b lang="en">{w.word}</b>{w.heard && w.heard !== w.word ? <> sonó como <b lang="en">{w.heard}</b></> : ' no sonó del todo clara'}. {w.tip}</li>)}
        {missed.length > 0 && <li>No se {missed.length > 1 ? 'oyeron' : 'oyó'}: <b lang="en">{missed.map((w) => show(w.word)).join(', ')}</b></li>}
      </ul>}
    </div>
  );
}
