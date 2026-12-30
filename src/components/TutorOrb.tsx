import { useEffect, useRef } from 'react';
import type { TutorId } from '../data/tutors';
import type { Mood, OrbScene } from '../three/orbScene';

export type { Mood };

/** Un tutor: su voz hecha de esferas. `ribbons` agrega las estelas de luz; `hero` deja lugar para el texto del inicio. */
export function TutorOrb({ id, mood = 'idle', title, ribbons = false, hero = false }: { id: TutorId; mood?: Mood; title?: string; ribbons?: boolean; hero?: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const orb = useRef<OrbScene | null>(null);
  const latest = useRef(mood);

  useEffect(() => {
    let gone = false;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    import('../three/orbScene').then(({ createOrbScene }) => {
      if (gone) return;
      orb.current = createOrbScene(box.current!, id, { still, ribbons, hero });
      orb.current.setMood(latest.current);
      box.current!.dataset.ready = '';
    }).catch(() => { /* sin WebGL queda el fondo, y la voz sigue funcionando */ });
    return () => { gone = true; orb.current?.dispose(); orb.current = null; };
  }, [id, ribbons, hero]);

  useEffect(() => { latest.current = mood; orb.current?.setMood(mood); }, [mood]);

  return <div className="orb" ref={box} role={title ? 'img' : undefined} aria-label={title} aria-hidden={title ? undefined : true} />;
}
