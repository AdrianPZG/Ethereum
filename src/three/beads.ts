/** Piezas comunes de las escenas hechas con esferas: material, geometría y luces. */
import {
  BackSide, BoxGeometry, type BufferAttribute, Color, InstancedBufferGeometry, Mesh, MeshBasicMaterial,
  MeshStandardMaterial, PMREMGenerator, Scene, type SphereGeometry, type Texture, type WebGLRenderer,
} from 'three';

export type Uniforms = Record<string, { value: unknown }>;

/** Material estándar de three.js con nuestra propia posición y color por esfera. */
export function beadMaterial(head: string, begin: string, uniforms: Uniforms): MeshStandardMaterial {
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

export function instanced(base: SphereGeometry, count: number): InstancedBufferGeometry {
  const g = new InstancedBufferGeometry();
  g.index = base.index;
  g.setAttribute('position', base.getAttribute('position') as BufferAttribute);
  g.setAttribute('normal', base.getAttribute('normal') as BufferAttribute);
  g.instanceCount = count;
  return g;
}

/** Un estudio de luces de colores: es lo que se refleja en las esferas y las hace verse sólidas. */
export function studioLight(renderer: WebGLRenderer): Texture {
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
