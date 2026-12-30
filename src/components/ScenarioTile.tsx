import { type PointerEvent, useState } from 'react';
import type { Scenario } from '../data/scenarios';
import { BeadIcon } from './BeadIcon';

/** Tarjeta de una conversación. La luz del borde sigue al cursor. */
export function ScenarioTile({ scenario, done, onStart }: { scenario: Scenario; done: boolean; onStart(): void }) {
  const [active, setActive] = useState(false);
  const follow = (e: PointerEvent<HTMLButtonElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--x', `${e.clientX - box.left}px`);
    e.currentTarget.style.setProperty('--y', `${e.clientY - box.top}px`);
  };
  return (
    <button
      className="tile" onClick={onStart} onPointerMove={follow}
      onPointerEnter={() => setActive(true)} onPointerLeave={() => setActive(false)}
      onFocus={() => setActive(true)} onBlur={() => setActive(false)}
    >
      <BeadIcon id={scenario.scene} active={active} />
      <span className="tile-text">
        <strong>{scenario.title}</strong>
        <span lang="en">{scenario.phrases[0].en}</span>
        {done && <em>Completada</em>}
      </span>
    </button>
  );
}
