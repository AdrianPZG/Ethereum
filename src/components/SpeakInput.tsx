import { useEffect, useRef, useState } from 'react';
import { canListen, listen, type Heard, type ListenError, type Listener, stopSpeaking } from '../lib/speech';

const ERRORS: Record<ListenError, string> = {
  blocked: 'El micrófono está bloqueado. Actívalo en el candado junto a la dirección y vuelve a intentar.',
  silence: 'No se oyó nada. Acércate al micrófono e intenta de nuevo.',
  network: 'El reconocimiento de voz necesita internet. Revisa tu conexión o responde por escrito.',
  'no-mic': 'No se encontró un micrófono. Conecta uno o responde por escrito.',
  other: 'El micrófono no respondió. Intenta de nuevo o responde por escrito.',
};

/** Botón para hablar, con el teclado siempre a la mano. */
export function SpeakInput({ lang, label, onHeard, onListening }: {
  lang: string;
  label: string;
  onHeard(heard: Heard): void;
  onListening(on: boolean): void;
}) {
  const supported = canListen();
  const [active, setActive] = useState(false);
  const [interim, setInterim] = useState('');
  const [error, setError] = useState('');
  const [typing, setTyping] = useState(!supported);
  const [text, setText] = useState('');
  const listener = useRef<Listener | null>(null);

  useEffect(() => () => listener.current?.cancel(), []);

  const end = () => { setActive(false); onListening(false); };
  const start = () => {
    stopSpeaking();
    setError(''); setInterim(''); setActive(true); onListening(true);
    listener.current = listen({
      lang,
      onInterim: setInterim,
      onDone: (heard) => { end(); onHeard(heard); },
      onError: (e) => { end(); setError(ERRORS[e]); },
    });
  };

  return (
    <div className="speak">
      {supported && (
        <button className={`mic ${active ? 'mic-on' : ''}`} onClick={() => (active ? listener.current?.stop() : start())}>
          <span className="bars" aria-hidden="true"><i /><i /><i /><i /></span>
          {active ? 'Terminé' : label}
        </button>
      )}
      <p className="interim" aria-live="polite">{active ? interim || 'Te escucho. Tómate tu tiempo.' : ''}</p>
      {error && <p className="error" role="alert">{error}</p>}
      {!supported && <p className="note">Este navegador no reconoce la voz. Abre Ethereum en Chrome o Edge para hablar.</p>}
      {!active && (typing ? (
        <form className="type" onSubmit={(e) => {
          e.preventDefault();
          if (text.trim()) { onHeard({ alternatives: [text.trim()], seconds: 0 }); setText(''); }
        }}>
          <input value={text} onChange={(e) => setText(e.target.value)} lang="en" aria-label="Tu respuesta en inglés" placeholder="Escribe en inglés" autoComplete="off" />
          <button className="btn">Enviar</button>
        </form>
      ) : <button className="link" onClick={() => setTyping(true)}>Prefiero escribir</button>)}
    </div>
  );
}
