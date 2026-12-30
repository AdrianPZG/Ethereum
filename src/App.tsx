import { Avatar } from './components/Avatar';
import { TUTORS } from './data/tutors';

export function App() {
  return (
    <main className="tutors">
      <h1>Ethereum</h1>
      <div className="tutor-row">
        {TUTORS.map((t) => <div key={t.id} className={`tutor tutor-${t.id}`}><Avatar id={t.id} /><strong>{t.name}</strong></div>)}
      </div>
    </main>
  );
}
