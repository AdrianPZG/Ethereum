/**
 * Estelas de luz detrás de la escena: tres cintas que se doblan despacio.
 * Cada una tiene un borde nítido y otro que se desvanece, y por eso parecen seda.
 */
import { Color, Mesh, NoBlending, PlaneGeometry, ShaderMaterial, Vector2 } from 'three';

const FRAGMENT = /* glsl */ `
  precision highp float;
  uniform float uTime, uStrength; uniform vec2 uSize, uFocus;
  uniform vec3 uColors[3];
  varying vec2 vUv;

  float ribbon(vec2 p, float phase, float bend, float width, float softness) {
    float path = sin(p.y * bend + uTime * 0.16 + phase) * 0.34 + sin(p.y * bend * 0.47 - uTime * 0.11 + phase * 2.3) * 0.3;
    float side = p.x - path;
    float w = width * (0.35 + 0.65 * sin(p.y * 1.3 + phase * 3.1 + uTime * 0.13) * sin(p.y * 1.3 + phase * 3.1 + uTime * 0.13));
    float sharp = smoothstep(-0.012, 0.012, side);
    float fade = exp(-max(side, 0.0) / (w * softness + 0.002));
    return sharp * fade * smoothstep(0.0, 0.25, w / width);
  }

  void main() {
    vec2 p = (vUv - uFocus) * vec2(uSize.x / uSize.y, 1.0) * 2.0;
    p = mat2(0.86, 0.5, -0.5, 0.86) * p;
    float a = ribbon(p + vec2(0.55, 0.0), 0.0, 1.5, 0.34, 0.6);
    float b = ribbon(p, 2.1, 1.9, 0.26, 0.5);
    float c = ribbon(p - vec2(0.6, 0.0), 4.4, 1.25, 0.4, 0.55);
    vec3 color = uColors[0] * a + uColors[1] * b + uColors[2] * c;
    float cover = clamp(a + b + c, 0.0, 1.0);
    // Se apagan hacia abajo, donde está el mar.
    float veil = smoothstep(0.02, 0.6, vUv.y) * uStrength;
    // Un grano mínimo evita que el degradado se vea en franjas.
    float grain = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
    gl_FragColor = vec4(clamp(color * veil + grain * 0.012 * cover, 0.0, 1.0), cover * veil);
  }
`;

const THEMES = {
  dark: { colors: ['#6a3df0', '#c65fe0', '#3f56d8'], strength: 0.62 },
  light: { colors: ['#d9b4f2', '#f2b6de', '#c3bdf5'], strength: 0.6 },
};

export interface Ribbons {
  mesh: Mesh;
  /** Avanza la animación. */
  time: { value: number };
  /** Dónde se cruzan las estelas, de 0 a 1 en el lienzo. */
  focus: Vector2;
  resize(width: number, height: number): void;
  theme(dark: boolean): void;
  dispose(): void;
}

export function createRibbons(): Ribbons {
  const uniforms = {
    uTime: { value: 0 }, uStrength: { value: 0.6 }, uSize: { value: new Vector2(1, 1) }, uFocus: { value: new Vector2(0.5, 0.6) },
    uColors: { value: [new Color(), new Color(), new Color()] },
  };
  const material = new ShaderMaterial({
    uniforms, fragmentShader: FRAGMENT,
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 1.0, 1.0); }',
    depthTest: false, depthWrite: false, blending: NoBlending,
  });
  const mesh = new Mesh(new PlaneGeometry(2, 2), material);
  mesh.frustumCulled = false;
  mesh.renderOrder = -1;
  return {
    mesh, time: uniforms.uTime, focus: uniforms.uFocus.value,
    resize: (w, h) => uniforms.uSize.value.set(w, h),
    theme(dark) {
      const t = dark ? THEMES.dark : THEMES.light;
      uniforms.uStrength.value = t.strength;
      // Color literal: el shader no pasa por la conversión de luz de three.js.
      t.colors.forEach((c, i) => uniforms.uColors.value[i].set(c).convertLinearToSRGB());
    },
    dispose() { mesh.geometry.dispose(); material.dispose(); },
  };
}
