import { useEffect, useRef, useState } from 'react';
import { hasVoice, speak } from '../lib/speech';
import { GREETINGS } from '../data/greetings';
import type { VoiceScene } from '../three/voiceScene';

/** La escena 3D de la entrada. three.js se descarga aparte para no retrasar el formulario. */
export function VoiceStage() {
  const box = useRef<HTMLDivElement>(null);
  const scene = useRef<VoiceScene | null>(null);
  const [greeting, setGreeting] = useState(GREETINGS[0]);
  const [state, setState] = useState<'loading' | 'ready' | 'flat'>('loading');

  useEffect(() => {
    let gone = false;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    import('../three/voiceScene')
      .then(({ createVoiceScene }) => createVoiceScene(box.current!, GREETINGS, { still, onWord: (g) => !gone && setGreeting(g) }))
      .then((s) => {
        if (gone) { s.dispose(); return; }
        scene.current = s;
        setState('ready');
      })
      .catch(() => !gone && setState('flat')); // sin WebGL
    return () => { gone = true; scene.current?.dispose(); scene.current = null; };
  }, []);

  const hear = () => {
    scene.current?.pulse();
    void speak(greeting.word, { lang: greeting.lang, female: true, rate: 0.9 });
  };

  return (
    <div className={`voice-stage is-${state}`}>
      <div className="voice-canvas" ref={box} aria-hidden="true" />
      {state === 'flat' && <p className="voice-flat" aria-hidden="true">{greeting.word}</p>}
      {state !== 'loading' && (
        <p className="greeting">
          <span>En {greeting.language}</span>
          {hasVoice(greeting.lang) && <button className="link" onClick={hear}>Escuchar</button>}
        </p>
      )}
    </div>
  );
}
