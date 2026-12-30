import { useState } from 'react';
import type { Scenario } from './data/scenarios';
import { tutorById } from './data/tutors';
import { useStore } from './lib/store';
import { Home } from './screens/Home';
import { Onboarding } from './screens/Onboarding';
import { Session } from './screens/Session';

export function App() {
  const { saved, setProfile, finishSession } = useStore();
  const [scenario, setScenario] = useState<Scenario | null>(null);

  if (!saved.profile) return <Onboarding onDone={setProfile} />;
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
  return <Home saved={saved} onStart={setScenario} onReset={() => setProfile(null)} />;
}
