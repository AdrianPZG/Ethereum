/**
 * La voz de un tutor, sin cara: un cuerpo de esferas que respira, vibra al hablar y
 * se recoge cuando escucha. Cada tutor tiene su propia forma.
 */
import {
  Color, DirectionalLight, Group, InstancedBufferAttribute, Mesh, PerspectiveCamera, Scene, SphereGeometry, WebGLRenderer,
} from 'three';
import type { TutorId } from '../data/tutors';
import { beadMaterial, instanced, studioLight } from './beads';
import { createRibbons } from './ribbons';

export type Mood = 'idle' | 'speaking' | 'listening' | 'happy';
export interface OrbScene { setMood(mood: Mood): void; dispose(): void }

const COUNT = 1500;
const COLORS: Record<TutorId, { dark: [string, string]; light: [string, string] }> = {
  maya: { dark: ['#b06cf5', '#ffc2f1'], light: ['#a04fd6', '#f08fd8'] },
  oliver: { dark: ['#6f63f2', '#cdb8ff'], light: ['#6a55d8', '#b79af5'] },
  ruby: { dark: ['#d95fc4', '#ffd0ea'], light: ['#c9469f', '#ff9fcf'] },
};

const HEAD = /* glsl */ `
  attribute vec3 aBase; attribute vec3 aDir; attribute float aRand;
  uniform float uTime, uSpeak, uListen, uHappy;
  varying float vMix;
`;
const BEGIN = /* glsl */ `
  // Ondas que recorren el cuerpo de polo a polo, como el sonido al salir.
  float breath = sin(uTime * 1.1 + aBase.y * 2.0) * 0.025;
  float voice = sin(aBase.y * 9.0 - uTime * 10.0) * 0.5 + sin(aBase.x * 7.0 + uTime * 7.0) * 0.3 + sin(aBase.z * 11.0 - uTime * 8.0) * 0.3;
  float inward = sin(length(aBase.xy) * 11.0 + uTime * 5.0) * 0.045 - 0.1;
  float burst = sin(clamp(uHappy, 0.0, 1.0) * 3.14159);
  float push = breath + voice * uSpeak * 0.2 + inward * uListen + burst * (0.06 + aRand * 0.16);
  vec3 center = aBase + aDir * push;
  float r = 0.034 * (0.8 + aRand * 0.4) * (1.0 + uSpeak * max(voice, 0.0) * 0.5 - uListen * 0.12);
  vMix = clamp(0.16 + aBase.y * 0.22 + uSpeak * max(voice, 0.0) * 0.9 + uListen * 0.45 + burst * 0.8, 0.0, 1.0);
  vec3 transformed = position * r + center;
`;

/** Posición de cada esfera y hacia dónde se mueve al vibrar. */
function body(id: TutorId): { base: Float32Array; dir: Float32Array } {
  const base = new Float32Array(COUNT * 3);
  const dir = new Float32Array(COUNT * 3);
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < COUNT; i++) {
    let p: [number, number, number];
    let d: [number, number, number];
    if (id === 'oliver') {
      // Tres anillos cruzados, ordenados como un instrumento.
      const ring = i % 3;
      const lane = Math.floor(i / 3) % 5;
      const u = (Math.floor(i / 15) / (COUNT / 15)) * Math.PI * 2 + lane * 0.031;
      const v = (lane / 5) * Math.PI * 2;
      const c = [Math.cos(u), Math.sin(u), 0];
      const n = [Math.cos(u) * Math.cos(v), Math.sin(u) * Math.cos(v), Math.sin(v)];
      const size = 1.06 - ring * 0.2;
      const turn = (q: number[]): [number, number, number] =>
        ring === 0 ? [q[0], q[1] * 0.42 - q[2] * 0.91, q[1] * 0.91 + q[2] * 0.42]
          : ring === 1 ? [q[2], q[0] * 0.8 + q[1] * 0.6, q[1] * 0.8 - q[0] * 0.6]
            : [q[0], q[1], q[2]];
      p = turn(c.map((x, k) => x * size + n[k] * 0.075));
      d = turn(n);
    } else {
      const y = 1 - (2 * (i + 0.5)) / COUNT;
      const s = Math.sqrt(1 - y * y);
      d = [Math.cos(golden * i) * s, y, Math.sin(golden * i) * s];
      // Ruby es una estrella de puntas suaves; Maya, una esfera.
      const peaks = Math.max(0, Math.sin(d[0] * 5.2) * Math.sin(d[1] * 5.2 + 0.8) * Math.sin(d[2] * 5.2 + 1.6));
      const size = id === 'ruby' ? 0.76 + Math.pow(peaks, 0.8) * 0.62 : 0.98;
      p = [d[0] * size, d[1] * size, d[2] * size];
    }
    base.set(p, i * 3);
    dir.set(d, i * 3);
  }
  return { base, dir };
}

export function createOrbScene(container: HTMLElement, id: TutorId, opts: { still: boolean; ribbons: boolean; hero: boolean }): OrbScene {
  const renderer = new WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  container.append(renderer.domElement);
  const scene = new Scene();
  const environment = studioLight(renderer);
  scene.environment = environment;
  const key = new DirectionalLight('#ffffff', 1.4);
  key.position.set(-2, 4, 5);
  scene.add(key);
  const camera = new PerspectiveCamera(30, 1, 0.1, 20);
  const ribbons = opts.ribbons ? createRibbons() : null;
  if (ribbons) scene.add(ribbons.mesh);

  const colorA = new Color();
  const colorB = new Color();
  const u = {
    uTime: { value: 0 }, uSpeak: { value: 0 }, uListen: { value: 0 }, uHappy: { value: 1 },
    uColorA: { value: colorA }, uColorB: { value: colorB },
  };
  const { base, dir } = body(id);
  const bead = new SphereGeometry(1, 12, 9);
  const geometry = instanced(bead, COUNT);
  geometry.setAttribute('aBase', new InstancedBufferAttribute(base, 3));
  geometry.setAttribute('aDir', new InstancedBufferAttribute(dir, 3));
  geometry.setAttribute('aRand', new InstancedBufferAttribute(Float32Array.from({ length: COUNT }, Math.random), 1));
  const material = beadMaterial(HEAD, BEGIN, u);
  const mesh = new Mesh(geometry, material);
  mesh.frustumCulled = false;
  const group = new Group();
  group.add(mesh);
  scene.add(group);

  const render = () => renderer.render(scene, camera);
  const darkQuery = matchMedia('(prefers-color-scheme: dark)');
  const applyTheme = () => {
    const [a, b] = COLORS[id][darkQuery.matches ? 'dark' : 'light'];
    colorA.set(a);
    colorB.set(b);
    scene.environmentIntensity = darkQuery.matches ? 0.95 : 1.15;
    ribbons?.theme(darkQuery.matches);
    render();
  };
  const resize = () => {
    const { clientWidth: w, clientHeight: h } = container;
    if (!w || !h) return;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    // Cabe completa aunque el espacio sea más alto que ancho.
    camera.position.z = 6.2 / Math.min(1, camera.aspect);
    // En el inicio la voz va a la derecha del texto, o arriba si la pantalla es angosta.
    const [x, y] = !opts.hero ? [0.5, 0.5] : w > 800 ? [0.73, 0.5] : [0.5, 0.29];
    if (opts.hero && w <= 800) camera.position.z = 12;
    camera.setViewOffset(w, h, (0.5 - x) * w, (0.5 - y) * h, w, h);
    camera.updateProjectionMatrix();
    ribbons?.focus.set(x, 1 - y);
    ribbons?.resize(w, h);
    render();
  };

  let mood: Mood = 'idle';
  let frame = 0;
  let last = performance.now();
  let visible = true;
  const ease = (value: { value: number }, goal: number, speed: number, dt: number) => {
    value.value += (goal - value.value) * (1 - Math.exp(-dt * speed));
  };
  const loop = (now: number) => {
    frame = requestAnimationFrame(loop);
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    u.uTime.value += dt;
    const t = u.uTime.value;
    // El navegador no entrega el volumen de su voz, así que el ritmo de sílabas es simulado.
    const syllable = Math.max(0, Math.sin(t * 13)) * 0.55 + Math.max(0, Math.sin(t * 5.3 + 1)) * 0.45;
    ease(u.uSpeak, mood === 'speaking' ? 0.35 + syllable * 0.75 : 0, 12, dt);
    ease(u.uListen, mood === 'listening' ? 1 : 0, 5, dt);
    u.uHappy.value = Math.min(1, u.uHappy.value + dt / 1.1);
    group.rotation.y = t * 0.22;
    group.rotation.x = Math.sin(t * 0.3) * 0.16;
    if (ribbons) ribbons.time.value = t;
    render();
  };
  const pause = () => cancelAnimationFrame(frame);
  const play = () => {
    pause();
    if (opts.still || document.hidden || !visible) return;
    last = performance.now();
    frame = requestAnimationFrame(loop);
  };

  applyTheme();
  resize();
  const size = new ResizeObserver(resize);
  size.observe(container);
  // Fuera de pantalla no gasta batería.
  const seen = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; play(); });
  seen.observe(container);
  darkQuery.addEventListener('change', applyTheme);
  document.addEventListener('visibilitychange', play);
  play();

  return {
    setMood(next) {
      if (next === 'happy' && mood !== 'happy' && !opts.still) u.uHappy.value = 0;
      mood = next;
    },
    dispose() {
      pause();
      size.disconnect();
      seen.disconnect();
      darkQuery.removeEventListener('change', applyTheme);
      document.removeEventListener('visibilitychange', play);
      [geometry, bead, material, environment].forEach((x) => x.dispose());
      ribbons?.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
