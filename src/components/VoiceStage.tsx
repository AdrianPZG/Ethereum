import { useEffect, useRef, useState } from 'react';
import { canSpeak, speak } from '../lib/speech';
import type { Pair, VoiceScene } from '../three/voiceScene';

const PAIRS: Pair[] = [
  { es: 'hola', en: 'hello' },
  { es: 'voz', en: 'voice' },
  { es: 'amigo', en: 'friend' },
  { es: 'sueño', en: 'dream' },
  { es: 'viaje', en: 'trip' },
  { es: 'mundo', en: 'world' },
];

/** La escena 3D de la entrada. three.js se descarga aparte para no retrasar el formulario. */
export function VoiceStage() {
  const box = useRef<HTMLDivElement>(null);
  const scene = useRef<VoiceScene | null>(null);
  const [pair, setPair] = useState(PAIRS[0]);
  const [state, setState] = useState<'loading' | 'ready' | 'flat'>('loading');

  useEffect(() => {
    let gone = false;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    import('../three/voiceScene')
      .then(({ createVoiceScene }) => createVoiceScene(box.current!, PAIRS, { still, onWord: (p) => !gone && setPair(p) }))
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
    void speak(pair.en, { lang: 'en-US', female: true, rate: 0.9 });
  };

  return (
    <div className={`voice-stage is-${state}`}>
      <div className="voice-canvas" ref={box} aria-hidden="true" />
      {state === 'flat' && <p className="voice-flat" aria-hidden="true">{pair.es}<br /><b>{pair.en}</b></p>}
      {state !== 'loading' && canSpeak && (
        <button className="hear" onClick={hear}>Oír <b lang="en">{pair.en}</b></button>
      )}
    </div>
  );
}
