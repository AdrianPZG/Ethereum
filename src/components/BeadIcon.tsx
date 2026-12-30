import { useEffect, useRef } from 'react';

export type SceneId = 'cafe' | 'office' | 'call' | 'airport' | 'park' | 'livingroom' | 'mic';

/** Siluetas en un cuadro de 100 por 100. La regla evenodd deja huecos donde se enciman. */
const SHAPES: Record<SceneId, string> = {
  cafe: 'M16 38H70V68a18 18 0 0 1-18 18H34a18 18 0 0 1-18-18z M70 44h6a14 14 0 0 1 0 28h-7v-9h6a5 5 0 0 0 0-10h-5z M30 10h7v18h-7z M49 10h7v18h-7z',
  office: 'M34 28v-6a10 10 0 0 1 10-10h12a10 10 0 0 1 10 10v6h16a8 8 0 0 1 8 8v42a8 8 0 0 1-8 8H18a8 8 0 0 1-8-8V36a8 8 0 0 1 8-8z M43 28h14v-7H43z M10 52h32v7h16v-7h32v-6H10z',
  call: 'M10 40h10v20H10z M27 26h10v48H27z M44 10h10v80H44z M61 30h10v40H61z M78 42h10v16H78z',
  airport: 'M45 12a6 6 0 0 1 12 0v26l36 22v11L57 60v18l11 8v8l-17-5-17 5v-8l11-8V60L9 71V60l36-22z',
  park: 'M14 10h44a8 8 0 0 1 8 8v22a8 8 0 0 1-8 8H32L18 61V48h-4a8 8 0 0 1-8-8V18a8 8 0 0 1 8-8z M74 36h12a8 8 0 0 1 8 8v22a8 8 0 0 1-8 8h-4v14L67 74H46a8 8 0 0 1-8-8v-9h24a12 12 0 0 0 12-12z',
  mic: 'M50 6a15 15 0 0 1 15 15v26a15 15 0 0 1-30 0V21A15 15 0 0 1 50 6z M20 44h8a22 22 0 0 0 44 0h8a30 30 0 0 1-26 30v10h14v8H32v-8h14V74A30 30 0 0 1 20 44z',
  livingroom: 'M12 16h76a6 6 0 0 1 6 6v46a6 6 0 0 1-6 6H12a6 6 0 0 1-6-6V22a6 6 0 0 1 6-6z M40 30v30l26-15z M30 80h40v8H30z',
};

const STEP = 5.6;

function dots(id: SceneId): [number, number][] {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 100;
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  ctx.fill(new Path2D(SHAPES[id]), 'evenodd');
  const { data } = ctx.getImageData(0, 0, 100, 100);
  const out: [number, number][] = [];
  let row = 0;
  for (let y = STEP / 2; y < 100; y += STEP * 0.87, row++) {
    for (let x = row % 2 ? STEP : STEP / 2; x < 100; x += STEP) {
      if (data[(Math.floor(y) * 100 + Math.floor(x)) * 4 + 3] > 120) out.push([x, y]);
    }
  }
  return out;
}

/** Tema de una conversación, dibujado con las mismas esferas. Ondula al pasar el cursor. */
export function BeadIcon({ id, active }: { id: SceneId; active: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext('2d')!;
    const points = dots(id);
    const size = 180;
    const ratio = Math.min(devicePixelRatio, 2);
    canvas.width = canvas.height = size * ratio;
    const k = (size * ratio) / 130;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Una esfera ya iluminada que se copia muchas veces: dibujar cada brillo sería lento.
    const bead = document.createElement('canvas');
    bead.width = bead.height = 64;
    const b = bead.getContext('2d')!;
    const light = b.createRadialGradient(22, 18, 1, 32, 32, 32);
    [[0, '#ffffff'], [0.14, '#ffdcf7'], [0.48, '#cf82ef'], [0.85, '#6a2ba2'], [1, '#8a4cc0']].forEach(([at, c]) => light.addColorStop(at as number, c as string));
    b.fillStyle = light;
    b.arc(32, 32, 31, 0, Math.PI * 2);
    b.fill();

    const draw = (t: number, power: number) => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const [x, y] of points) {
        const wave = Math.sin(x * 0.09 + y * 0.05 - t * 5) * power;
        const r = STEP * 0.54 * (1 + wave * 0.38) * k;
        ctx.drawImage(bead, (x + 15) * k - r, (y + 15 + wave * 3.2) * k - r, r * 2, r * 2);
      }
    };
    draw(0, 0);
    if (!active || still) return;
    let frame = 0;
    const start = performance.now();
    const loop = (now: number) => {
      const t = Math.max(0, (now - start) / 1000);
      draw(t, Math.min(1, t * 2.5));
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [id, active]);

  return <canvas ref={ref} className="bead-icon" aria-hidden="true" />;
}
