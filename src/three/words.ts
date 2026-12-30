/** Convierte una palabra en posiciones de esferas, leyendo los píxeles de sus letras. */

export interface WordShape {
  /** x, y, z y radio de cada esfera, en el orden en que se lee la palabra. */
  data: Float32Array;
  width: number;
}

const FONT = '"Gabarito Variable"';
/** Los alfabetos que Gabarito no tiene usan la fuente del sistema. */
export const loadFont = () => document.fonts.load(`800 200px ${FONT}`, 'hola áéíóúñ');

/** `rtl`: en árabe la palabra se deshace de derecha a izquierda, como se lee. */
export function wordShape(word: string, count: number, rtl = false): WordShape {
  const canvas = document.createElement('canvas');
  const size = 200;
  let ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  const font = `800 ${size}px ${FONT}, sans-serif`;
  ctx.font = font;
  canvas.width = Math.ceil(ctx.measureText(word).width) + 20;
  canvas.height = size * 1.5;
  ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  ctx.font = font;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(word, 10, size);
  const { data: px, width: w, height: h } = ctx.getImageData(0, 0, canvas.width, canvas.height);

  const sample = (step: number) => {
    const points: [number, number][] = [];
    let row = 0;
    // Filas alternadas, como un panal: llena mejor los trazos curvos.
    for (let y = step / 2; y < h; y += step * 0.87, row++) {
      for (let x = (row % 2 ? step : step / 2); x < w; x += step) {
        if (px[(Math.floor(y) * w + Math.floor(x)) * 4 + 3] > 128) points.push([x, y]);
      }
    }
    return points;
  };

  // Dos capas de profundidad: busca el paso más fino que quepa en `count`.
  let low = 3;
  let high = 40;
  for (let i = 0; i < 12; i++) {
    const mid = (low + high) / 2;
    if (sample(mid).length * 2 > count) low = mid; else high = mid;
  }
  const step = high;
  const points = sample(step).sort((a, b) => (rtl ? b[0] - a[0] : a[0] - b[0]));

  const unit = 1 / size;
  const radius = step * unit * 0.56;
  const out = new Float32Array(count * 4);
  for (let i = 0; i < count; i++) {
    // Las esferas que sobran se guardan con radio cero, repartidas por la palabra.
    const used = i < points.length * 2;
    const k = used ? Math.floor(i / 2) : Math.floor(Math.random() * points.length);
    const [x, y] = points[k] ?? [w / 2, h / 2];
    out[i * 4] = (x - w / 2) * unit;
    out[i * 4 + 1] = (size * 0.66 - y) * unit;
    out[i * 4 + 2] = (i % 2 ? 1 : -1) * radius * 0.85;
    out[i * 4 + 3] = used ? radius : 0;
  }
  return { data: out, width: w * unit };
}
