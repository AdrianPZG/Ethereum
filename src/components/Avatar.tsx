import { useEffect, useState } from 'react';
import type { TutorId } from '../data/tutors';

export type Mood = 'idle' | 'speaking' | 'listening' | 'happy';

const LOOK: Record<TutorId, { skin: string; shade: string; hair: string; shirt: string; collar: string }> = {
  maya: { skin: '#b97849', shade: '#9f6238', hair: '#2a1a1f', shirt: '#ffc83d', collar: '#e0a516' },
  oliver: { skin: '#f3c9a5', shade: '#dda97f', hair: '#8a4a25', shirt: '#2f9e78', collar: '#ffffff' },
  ruby: { skin: '#f7d3b8', shade: '#e4b08d', hair: '#e0503f', shirt: '#7fb2ff', collar: '#4d8bee' },
};

function HairBack({ id, color }: { id: TutorId; color: string }) {
  if (id === 'maya') return <g fill={color}><circle cx="100" cy="36" r="24" /><path d="M48 98c-6-50 18-72 52-72s58 22 52 72c-1 14-8 20-14 20H62c-6 0-13-6-14-20z" /></g>;
  if (id === 'ruby') return <path fill={color} d="M42 158c4-20 2-42 4-66 3-40 26-60 54-60s51 20 54 60c2 24 0 46 4 66-12 6-30 6-36 0H78c-6 6-24 6-36 0z" />;
  return null;
}

function HairFront({ id, color }: { id: TutorId; color: string }) {
  if (id === 'maya') return <path fill={color} d="M55 92c2-34 18-50 45-50s43 16 45 50c-10-6-16-18-18-28-14 10-40 14-56 8-4 8-8 16-16 20z" />;
  if (id === 'ruby') return <path fill={color} d="M53 98c-2-38 18-56 47-56s49 18 47 56c-6-10-8-22-10-30-24 2-44-2-54-12-6 14-20 24-30 42z" />;
  return (
    <g fill={color}>
      <path d="M52 92c-4-34 14-56 46-58 34-2 54 20 50 58-6-6-8-14-9-22-18 2-36-2-48-10-8 8-26 12-31 12-2 6-4 14-8 20z" />
      <path d="M60 118c4 34 20 46 40 46s36-12 40-46c-6 8-14 12-22 12-6-6-30-6-36 0-8 0-16-4-22-12z" />
    </g>
  );
}

/** Dibujo propio de cada tutor. La boca se mueve mientras habla. */
export function Avatar({ id, mood = 'idle', title }: { id: TutorId; mood?: Mood; title?: string }) {
  const look = LOOK[id];
  const [mouth, setMouth] = useState(0);
  const [blink, setBlink] = useState(false);

  useEffect(() => {
    if (mood !== 'speaking') { setMouth(0); return; }
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { setMouth(6); return; }
    const timer = setInterval(() => setMouth(2 + Math.random() * 10), 110);
    return () => clearInterval(timer);
  }, [mood]);

  useEffect(() => {
    let close = 0;
    const timer = setInterval(() => {
      setBlink(true);
      close = window.setTimeout(() => setBlink(false), 130);
    }, 3600);
    return () => { clearInterval(timer); clearTimeout(close); };
  }, []);

  const brow = mood === 'listening' ? -4 : mood === 'happy' ? -2 : 0;
  return (
    <svg className={`avatar avatar-${mood}`} viewBox="0 0 200 230" role={title ? 'img' : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      <HairBack id={id} color={look.hair} />
      <path d="M18 230c2-42 30-58 60-62h44c30 4 58 20 60 62z" fill={look.shirt} />
      <path d="M82 144h36v26c0 10-36 10-36 0z" fill={look.shade} />
      <path d="M76 168c8 14 40 14 48 0l8 4c-10 24-54 24-64 0z" fill={look.collar} />
      <g className="avatar-head">
        <circle cx="54" cy="104" r="9" fill={look.shade} />
        <circle cx="146" cy="104" r="9" fill={look.shade} />
        <path d="M54 92c0-32 18-46 46-46s46 14 46 46c0 40-18 66-46 66s-46-26-46-66z" fill={look.skin} />
        <HairFront id={id} color={look.hair} />
        <g stroke={look.hair} strokeWidth="4.5" strokeLinecap="round" fill="none" transform={`translate(0 ${brow})`}>
          <path d="M71 86c5-4 12-4 17-1" /><path d="M112 85c5-3 12-3 17 1" />
        </g>
        <g fill="#14163a">
          {blink || mood === 'happy'
            ? <path d="M73 101c4-5 10-5 14 0M113 101c4-5 10-5 14 0" stroke="#14163a" strokeWidth="4" strokeLinecap="round" fill="none" />
            : <><circle cx="80" cy="100" r="5.5" /><circle cx="120" cy="100" r="5.5" /></>}
        </g>
        {id === 'oliver' && <g fill="none" stroke="#14163a" strokeWidth="3.5"><circle cx="80" cy="100" r="14" /><circle cx="120" cy="100" r="14" /><path d="M94 99c4-3 8-3 12 0" /></g>}
        {id === 'ruby' && <g fill="#d98f6c"><circle cx="70" cy="114" r="1.8" /><circle cx="77" cy="117" r="1.8" /><circle cx="123" cy="117" r="1.8" /><circle cx="130" cy="114" r="1.8" /></g>}
        {id === 'maya' && <g fill="#ffc83d"><circle cx="53" cy="118" r="5" /><circle cx="147" cy="118" r="5" /></g>}
        <path d="M98 106c-3 7-3 9 3 10" stroke={look.shade} strokeWidth="3.5" strokeLinecap="round" fill="none" />
        {mouth > 0
          ? <ellipse cx="100" cy="134" rx={12 - mouth * 0.25} ry={mouth} fill="#7a1f33" />
          : <path d={mood === 'happy' ? 'M84 128c6 14 26 14 32 0z' : 'M88 132c7 6 17 6 24 0'} stroke="#7a1f33" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" fill={mood === 'happy' ? '#ffffff' : 'none'} />}
      </g>
    </svg>
  );
}
