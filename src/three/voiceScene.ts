/**
 * Escena de entrada: un saludo se deshace en una onda de sonido y se rearma en otro
 * idioma, flotando sobre un mar que ondula cuando la palabra "suena".
 *
 * El movimiento se calcula en la tarjeta gráfica (vertex shader): por cuadro solo se
 * mandan unos cuantos números, así que corre bien en laptops sin gráficos dedicados.
 */
import {
  BackSide, BoxGeometry, BufferAttribute, Color, Fog, Group, InstancedBufferAttribute, InstancedBufferGeometry,
  Mesh, MeshBasicMaterial, MeshStandardMaterial, PerspectiveCamera, PMREMGenerator, Scene, SphereGeometry,
  Vector2, Vector3, WebGLRenderer, DirectionalLight, type Texture, Plane, Raycaster,
} from 'three';
import type { Greeting } from '../data/greetings';
import { createRibbons } from './ribbons';
import { loadFont, wordShape, type WordShape } from './words';

export interface VoiceScene {
  /** Manda una onda por el mar, como si la palabra sonara. */
  pulse(): void;
  dispose(): void;
}

const BEADS = 2600;
const HOLD = 2.1;
const MORPH = 1.8;

const THEMES = {
  light: { fog: '#e8c8ec', a: '#9a4fd0', b: '#e58ad9', sea: '#c79ae0', env: 1.15, key: 1.6 },
  dark: { fog: '#1a0a2c', a: '#a66bff', b: '#f0a9ec', sea: '#4a1f7a', env: 0.95, key: 1.3 },
};

const MORPH_VERTEX = /* glsl */ `
  attribute vec4 aFrom; attribute vec4 aTo; attribute vec3 aRand;
  uniform float uT, uTime, uFrom, uTo, uPush; uniform vec3 uPointer;
  varying float vMix;
`;
const MORPH_BEGIN = /* glsl */ `
  float order = float(gl_InstanceID) / ${BEADS.toFixed(1)};
  // La palabra se deshace de izquierda a derecha, igual que se pronuncia.
  float t = smoothstep(0.0, 1.0, clamp((uT * 1.6 - order * 0.5 - aRand.x * 0.1) , 0.0, 1.0));
  float arc = sin(t * 3.14159);
  vec3 a = aFrom.xyz * vec3(uFrom, uFrom, uFrom);
  vec3 b = aTo.xyz * vec3(uTo, uTo, uTo);
  float wx = mix(a.x, b.x, 0.5) * 1.12;
  float turn = wx * 5.0 - uTime * 5.0 + aRand.y * 0.9;
  float swell = 0.34 + 0.16 * sin(wx * 2.3 + uTime * 2.0);
  vec3 wave = vec3(wx, sin(turn) * swell, cos(turn) * swell * 1.5 + (aRand.z - 0.5) * 0.25);
  vec3 center = mix(mix(a, wave, t), mix(wave, b, t), t);
  center.y += sin(uTime * 1.3 + center.x * 1.7) * 0.018;
  // El cursor aparta las esferas.
  vec3 away = center - uPointer;
  float near = exp(-dot(away.xy, away.xy) * 9.0) * uPush;
  center += vec3(normalize(away.xy + 1e-4) * near * 0.22, near * 0.45);
  float r = mix(aFrom.w * uFrom, aTo.w * uTo, t) * (1.0 - arc * 0.28);
  vMix = t;
  vec3 transformed = position * r + center;
`;
const SEA_VERTEX = /* glsl */ `
  attribute vec2 aPlace; uniform float uTime, uPulse;
  varying float vMix;
`;
const SEA_BEGIN = /* glsl */ `
  float d = length(aPlace - vec2(0.0, 0.0));
  float h = sin(aPlace.x * 1.25 + uTime * 0.8) * 0.07 + sin(aPlace.y * 1.7 - uTime * 0.65 + aPlace.x * 0.6) * 0.07;
  float ring = d - uPulse * 3.4;
  float ripple = exp(-ring * ring * 3.0) * exp(-uPulse * 0.55);
  h += ripple * 0.42;
  vMix = clamp(ripple * 1.1, 0.0, 1.0);
  vec3 transformed = position * (0.022 + 0.016 * smoothstep(-0.1, 0.4, h)) + vec3(aPlace.x, h, aPlace.y);
`;

type Uniforms = Record<string, { value: unknown }>;

/** Material estándar de three.js con nuestra propia posición y color por esfera. */
function beadMaterial(head: string, begin: string, uniforms: Uniforms): MeshStandardMaterial {
  const material = new MeshStandardMaterial({ roughness: 0.24, metalness: 0.08 });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\n${head}`)
      .replace('#include <begin_vertex>', begin);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec3 uColorA, uColorB; varying float vMix;')
      .replace('#include <color_fragment>', 'diffuseColor.rgb = mix(uColorA, uColorB, vMix);');
  };
  material.customProgramCacheKey = () => begin;
  return material;
}

function instanced(base: SphereGeometry, count: number): InstancedBufferGeometry {
  const g = new InstancedBufferGeometry();
  g.index = base.index;
  g.setAttribute('position', base.getAttribute('position') as BufferAttribute);
  g.setAttribute('normal', base.getAttribute('normal') as BufferAttribute);
  g.instanceCount = count;
  return g;
}

/** Un estudio de luces de colores: es lo que se refleja en las esferas y las hace verse sólidas. */
function studioLight(renderer: WebGLRenderer): Texture {
  const room = new Scene();
  const box = new BoxGeometry();
  const add = (color: string, power: number, position: [number, number, number], scale: [number, number, number]) => {
    const mesh = new Mesh(box, new MeshBasicMaterial({ color: new Color(color).multiplyScalar(power), side: BackSide }));
    mesh.position.set(...position);
    mesh.scale.set(...scale);
    room.add(mesh);
  };
  add('#7a4fb0', 0.45, [0, 0, 0], [20, 20, 20]);
  const lamp = (...args: Parameters<typeof add>) => {
    add(...args);
    ((room.children.at(-1) as Mesh).material as MeshBasicMaterial).side = 0;
  };
  lamp('#ffffff', 9, [-3, 8, 4], [6, 0.2, 4]);
  lamp('#ffc4e8', 5, [8, 2, 3], [0.2, 5, 4]);
  lamp('#b070ff', 4.5, [-8, -1, 2], [0.2, 4, 5]);
  lamp('#9fa8ff', 4, [2, 1, -8], [8, 3, 0.2]);
  const pmrem = new PMREMGenerator(renderer);
  const texture = pmrem.fromScene(room, 0.03).texture;
  pmrem.dispose();
  box.dispose();
  room.children.forEach((c) => ((c as Mesh).material as MeshBasicMaterial).dispose());
  return texture;
}

/** `container` es donde va el lienzo; su elemento padre marca la zona libre para la palabra. */
export async function createVoiceScene(container: HTMLElement, greetings: Greeting[], opts: {
  still: boolean;
  onWord(greeting: Greeting): void;
}): Promise<VoiceScene> {
  await loadFont();
  const renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  let ratio = Math.min(devicePixelRatio, 1.75);
  renderer.setPixelRatio(ratio);
  container.append(renderer.domElement);

  const scene = new Scene();
  const environment = studioLight(renderer);
  scene.environment = environment;
  const key = new DirectionalLight('#ffffff', 1.5);
  key.position.set(-2, 4, 5);
  scene.add(key);
  const camera = new PerspectiveCamera(32, 1, 0.1, 60);

  const ribbons = createRibbons();
  scene.add(ribbons.mesh);

  // --- La palabra
  const colorA = new Color();
  const colorB = new Color();
  const word: Record<'uT' | 'uTime' | 'uFrom' | 'uTo' | 'uPush', { value: number }> & Uniforms = {
    uT: { value: 0 }, uTime: { value: 0 }, uFrom: { value: 1 }, uTo: { value: 1 }, uPush: { value: 0 },
    uPointer: { value: new Vector3(99, 99, 0) }, uColorA: { value: colorA }, uColorB: { value: colorB },
  };
  const beadBase = new SphereGeometry(1, 14, 10);
  const beads = instanced(beadBase, BEADS);
  const from = new InstancedBufferAttribute(new Float32Array(BEADS * 4), 4);
  const to = new InstancedBufferAttribute(new Float32Array(BEADS * 4), 4);
  beads.setAttribute('aFrom', from);
  beads.setAttribute('aTo', to);
  beads.setAttribute('aRand', new InstancedBufferAttribute(Float32Array.from({ length: BEADS * 3 }, Math.random), 3));
  const beadMat = beadMaterial(MORPH_VERTEX, MORPH_BEGIN, word);
  const wordMesh = new Mesh(beads, beadMat);
  wordMesh.frustumCulled = false;
  const wordGroup = new Group();
  wordGroup.add(wordMesh);
  scene.add(wordGroup);

  // --- El mar de sonido
  const COLS = 110;
  const ROWS = 40;
  const places = new Float32Array(COLS * ROWS * 2);
  for (let i = 0; i < COLS * ROWS; i++) {
    places[i * 2] = ((i % COLS) - COLS / 2 + (Math.floor(i / COLS) % 2) * 0.5) * 0.15;
    places[i * 2 + 1] = (Math.floor(i / COLS) - ROWS * 0.68) * 0.19;
  }
  const seaBase = new SphereGeometry(1, 8, 6);
  const seaGeo = instanced(seaBase, COLS * ROWS);
  seaGeo.setAttribute('aPlace', new InstancedBufferAttribute(places, 2));
  const seaColor = new Color();
  const seaUniforms = { uTime: word.uTime, uPulse: { value: 9 }, uColorA: { value: seaColor }, uColorB: { value: colorB } };
  const seaMat = beadMaterial(SEA_VERTEX, SEA_BEGIN, seaUniforms);
  const sea = new Mesh(seaGeo, seaMat);
  sea.frustumCulled = false;
  sea.position.y = -0.95;
  scene.add(sea);

  // --- Tema
  const darkQuery = matchMedia('(prefers-color-scheme: dark)');
  const applyTheme = () => {
    const theme = darkQuery.matches ? THEMES.dark : THEMES.light;
    colorA.set(theme.a);
    colorB.set(theme.b);
    seaColor.set(theme.sea);
    scene.fog = new Fog(theme.fog, 5.5, 11.5);
    ribbons.theme(darkQuery.matches);
    scene.environmentIntensity = theme.env;
    key.intensity = theme.key;
    if (opts.still) render();
  };

  // --- Secuencia: saludo, onda, siguiente saludo. Cada forma se calcula al necesitarla.
  const cache = new Map<number, WordShape>();
  const shape = (i: number) => {
    const k = i % greetings.length;
    if (!cache.has(k)) cache.set(k, wordShape(greetings[k].word, BEADS, greetings[k].rtl));
    return cache.get(k)!;
  };
  let index = 0;
  let fits = { width: 3 };
  let elapsed = 0;
  let morphing = false;
  let current = shape(0);
  let target = shape(1);
  const fit = (s: WordShape) => Math.min(1.5, fits.width / s.width);

  function setShapes(a: WordShape, b: WordShape, tintA: Color, tintB: Color) {
    current = a; target = b;
    from.copyArray(a.data); from.needsUpdate = true;
    to.copyArray(b.data); to.needsUpdate = true;
    word.uColorA.value = tintA;
    word.uColorB.value = tintB;
    word.uFrom.value = fit(a);
    word.uTo.value = fit(b);
    word.uT.value = 0;
  }
  const prepare = () => {
    const [a, b] = index % 2 ? [colorB, colorA] : [colorA, colorB];
    setShapes(shape(index), shape(index + 1), a, b);
  };

  function endMorph() {
    morphing = false;
    elapsed = 0;
    index = (index + 1) % greetings.length;
    prepare();
    pulse();
    opts.onWord(greetings[index]);
  }
  const pulse = () => { seaUniforms.uPulse.value = 0; };

  // --- Cursor
  const pointer = new Vector2();
  const tilt = new Vector2();
  const ray = new Raycaster();
  const wall = new Plane(new Vector3(0, 0, 1), 0);
  const hit = new Vector3(99, 99, 0);
  let over = false;
  const onMove = (e: PointerEvent) => {
    const r = container.getBoundingClientRect();
    pointer.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    over = Math.abs(pointer.x) <= 1 && Math.abs(pointer.y) <= 1 && e.pointerType === 'mouse';
    pointer.clampScalar(-1.4, 1.4);
  };

  // --- Tamaño
  const resize = () => {
    const { clientWidth: w, clientHeight: h } = container;
    if (!w || !h) return;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    const distance = 6;
    camera.position.set(0, 0.55, distance);
    camera.lookAt(0, -0.12, 0);
    // El lienzo pasa por detrás del formulario; la palabra se centra solo en la parte libre.
    const free = container.parentElement!.clientWidth;
    ribbons.resize(w, h);
    ribbons.focus.set(free / w / 2, 0.62);
    camera.setViewOffset(w, h, (w - free) / 2, 0, w, h);
    camera.updateProjectionMatrix();
    const visible = (2 * Math.tan((camera.fov * Math.PI) / 360) * distance * free) / h;
    fits = { width: visible * 0.76 };
    word.uFrom.value = fit(current);
    word.uTo.value = fit(target);
    if (opts.still) render();
  };

  function render() { renderer.render(scene, camera); }

  // --- Ciclo
  let frame = 0;
  let last = performance.now();
  let slow = 0;
  let counted = 0;
  const loop = (now: number) => {
    frame = requestAnimationFrame(loop);
    const raw = (now - last) / 1000;
    last = now;
    const dt = Math.min(raw, 0.05);
    elapsed += dt;
    word.uTime.value += dt;
    seaUniforms.uPulse.value += dt;
    ribbons.time.value += dt;

    if (morphing) {
      word.uT.value = Math.min(1, elapsed / MORPH);
      if (elapsed >= MORPH) endMorph();
    } else if (elapsed > HOLD) { morphing = true; elapsed = 0; }

    tilt.lerp(pointer, 1 - Math.exp(-dt * 3));
    wordGroup.rotation.set(-tilt.y * 0.12, tilt.x * 0.3 + Math.sin(word.uTime.value * 0.5) * 0.06, 0);
    if (over) {
      ray.setFromCamera(pointer, camera);
      if (ray.ray.intersectPlane(wall, hit)) (word.uPointer.value as Vector3).copy(hit);
    }
    word.uPush.value += ((over ? 1 : 0) - word.uPush.value) * (1 - Math.exp(-dt * 5));

    // Si el equipo no alcanza, baja la resolución antes de que se note lento.
    if (raw < 0.5 && ++counted > 20) {
      slow += raw > 0.026 ? 1 : -0.5;
      slow = Math.max(0, slow);
      if (slow > 40 && ratio > 0.8) {
        ratio = Math.max(0.75, ratio * 0.75);
        renderer.setPixelRatio(ratio);
        slow = 0;
      }
    }
    render();
  };
  const play = () => { cancelAnimationFrame(frame); last = performance.now(); frame = requestAnimationFrame(loop); };
  const onVisibility = () => (document.hidden ? cancelAnimationFrame(frame) : play());

  if (opts.still) index = 1;
  prepare();
  applyTheme();
  resize();
  opts.onWord(greetings[index]);
  const observer = new ResizeObserver(resize);
  observer.observe(container);
  darkQuery.addEventListener('change', applyTheme);
  if (!opts.still) {
    window.addEventListener('pointermove', onMove);
    document.addEventListener('visibilitychange', onVisibility);
    play();
  }

  return {
    pulse,
    dispose() {
      cancelAnimationFrame(frame);
      observer.disconnect();
      darkQuery.removeEventListener('change', applyTheme);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('visibilitychange', onVisibility);
      [beads, beadBase, seaGeo, seaBase, beadMat, seaMat, environment].forEach((x) => x.dispose());
      ribbons.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
