import { type FormEvent, useRef, useState } from 'react';
import { Avatar } from '../components/Avatar';
import { authMessage, authReady, sendCode, type SignedIn, withGoogle } from '../lib/auth';
import { COUNTRIES, toInternational } from '../lib/phone';

type Mode = 'login' | 'create';
const TEXT = {
  login: { title: 'Entra y sigue hablando inglés', google: 'Entrar con Google', phone: 'Entrar con teléfono', swap: '¿Es tu primera vez? Crea tu cuenta' },
  create: { title: 'Crea tu cuenta y empieza a hablar', google: 'Crear cuenta con Google', phone: 'Crear cuenta con teléfono', swap: '¿Ya tienes cuenta? Inicia sesión' },
};

export function Login({ onSignedIn, onGuest }: { onSignedIn(result: SignedIn, mode: Mode): void; onGuest(): void }) {
  const [mode, setMode] = useState<Mode>('login');
  const [country, setCountry] = useState(COUNTRIES[0]);
  const [phone, setPhone] = useState('');
  const [sentTo, setSentTo] = useState('');
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const confirm = useRef<((code: string) => Promise<SignedIn>) | null>(null);
  const captchaBox = useRef<HTMLDivElement>(null);
  const text = TEXT[mode];

  const run = async (action: () => Promise<void>) => {
    setBusy(true); setError('');
    try { await action(); } catch (e) { setError(authMessage(e) ?? ''); } finally { setBusy(false); }
  };
  const google = () => run(async () => onSignedIn(await withGoogle(), mode));
  const send = (event?: FormEvent) => {
    event?.preventDefault();
    const number = toInternational(phone, country);
    if (!number) { setError(`Revisa el número: en ${country.name} lleva ${country.digits[0]} dígitos.`); return; }
    void run(async () => {
      confirm.current = await sendCode(number, captchaBox.current!);
      setCode('');
      setSentTo(number);
    });
  };
  const verify = (event: FormEvent) => {
    event.preventDefault();
    void run(async () => onSignedIn(await confirm.current!(code), mode));
  };

  return (
    <main className="onboard">
      <div className="onboard-stage"><Avatar id="maya" mood={sentTo ? 'listening' : 'happy'} /></div>
      <section className="onboard-body login">
        <h1>{sentTo ? 'Escribe el código que te llegó' : text.title}</h1>

        {!authReady && (
          <div className="setup">
            <p>Las cuentas todavía no están conectadas a Firebase. Los pasos están en docs/login.md.</p>
            <button className="btn" onClick={onGuest}>Probar sin cuenta</button>
          </div>
        )}

        {sentTo ? (
          <form className="stack" onSubmit={verify}>
            <p>Lo enviamos por SMS al {sentTo}.</p>
            <label className="field">Código de 6 dígitos
              <input className="code" value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))} inputMode="numeric" autoComplete="one-time-code" autoFocus />
            </label>
            <button className="btn btn-main" disabled={busy || code.length < 6}>{busy ? 'Revisando…' : 'Confirmar código'}</button>
            <div className="actions">
              <button type="button" className="link" disabled={busy} onClick={() => send()}>Enviar otro código</button>
              <button type="button" className="link" onClick={() => { setSentTo(''); setError(''); }}>Cambiar número</button>
            </div>
          </form>
        ) : <>
          <button className="btn btn-main" disabled={busy || !authReady} onClick={google}>{text.google}</button>
          <form className="stack" onSubmit={send}>
            <div className="phone">
              <label className="field">País
                <select value={country.code} onChange={(e) => setCountry(COUNTRIES.find((c) => c.code === e.target.value)!)}>
                  {COUNTRIES.map((c) => <option key={c.code} value={c.code}>{c.name} +{c.prefix}</option>)}
                </select>
              </label>
              <label className="field">Teléfono
                <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" />
              </label>
            </div>
            <button className="btn" disabled={busy || !authReady || !phone.trim()}>{busy ? 'Un momento…' : text.phone}</button>
            <p className="note">Te llegará un código por SMS. Tu operador podría cobrarte por recibirlo.</p>
          </form>
          <button className="link" onClick={() => { setMode(mode === 'login' ? 'create' : 'login'); setError(''); }}>{text.swap}</button>
        </>}
        {error && <p className="error" role="alert">{error}</p>}
        <div ref={captchaBox} />
      </section>
    </main>
  );
}
