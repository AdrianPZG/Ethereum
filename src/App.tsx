import { useEffect, useState } from 'react';
import type { Scenario } from './data/scenarios';
import { tutorById } from './data/tutors';
import { type Account, authReady, logOut, type SignedIn, watchAccount } from './lib/auth';
import { useStore } from './lib/store';
import { Home } from './screens/Home';
import { Login } from './screens/Login';
import { Onboarding } from './screens/Onboarding';
import { Session } from './screens/Session';

export function App() {
  // undefined: aún no sabemos si hay una sesión abierta.
  const [account, setAccount] = useState<Account | null | undefined>(authReady ? undefined : null);
  const [guest, setGuest] = useState(false);
  const [notice, setNotice] = useState('');

  useEffect(() => (authReady ? watchAccount(setAccount) : undefined), []);

  const signedIn = ({ account, isNew }: SignedIn, mode: 'login' | 'create') => {
    if (mode === 'login' && isNew) setNotice('No había una cuenta con esos datos, así que creamos una.');
    if (mode === 'create' && !isNew) setNotice('Ya tenías una cuenta con esos datos. Entraste a ella.');
    setAccount(account);
  };

  if (account === undefined) return <p className="loading" role="status">Abriendo Ethereum…</p>;
  if (!account && !guest) return <Login onSignedIn={signedIn} onGuest={() => setGuest(true)} />;
  return <>
    {notice && <div className="notice" role="status"><p>{notice}</p><button className="link" onClick={() => setNotice('')}>Entendido</button></div>}
    <Learn
      key={account?.id ?? 'guest'}
      account={account}
      onLeave={async () => {
        setNotice('');
        if (account) await logOut();
        setGuest(false);
      }}
    />
  </>;
}

function Learn({ account, onLeave }: { account: Account | null; onLeave(): void }) {
  const { saved, setProfile, finishSession } = useStore(account?.id ?? null);
  const [scenario, setScenario] = useState<Scenario | null>(null);

  if (!saved.profile) return <Onboarding firstName={account?.name.split(' ')[0] ?? ''} onDone={setProfile} />;
  if (scenario) {
    return (
      <Session
        scenario={scenario}
        tutor={tutorById(saved.profile.tutor)}
        level={saved.profile.level}
        onExit={() => setScenario(null)}
        onSave={finishSession}
      />
    );
  }
  return <Home saved={saved} contact={account?.contact ?? null} onStart={setScenario} onReset={() => setProfile(null)} onLeave={onLeave} />;
}
