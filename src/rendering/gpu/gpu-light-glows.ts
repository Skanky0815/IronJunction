import { Container, Geometry, Mesh, Shader, State } from 'pixi.js';
import { LIGHT_LOOKS } from '../lights/light-sources';
import type { LightSource } from '../lights/light-sources';
import { WORLD_DEPTH_GLSL } from './gpu-depth';
import { view } from './gpu-model';

export const GLOW_NEAR = 0.4;
export const GLOW_DAY = { gas: 0, electric: 0, oil: 0.3, tail: 0.3 };
const CORNERS = [
  [-1, -1],
  [1, -1],
  [1, 1],
  [-1, 1],
];

export const GLOW_STATE = {
  depthTest: true,
  depthMask: false,
  blendMode: 'add' as const,
};

export const GLOW_VERTEX_SOURCE = `
in vec3 aPosition;
in vec2 aUv;
in vec4 aLook;
in vec4 aAim;
out vec2 vUv;
out vec4 vTone;
out float vNight;
uniform mat3 uProjectionMatrix;
uniform mat3 uWorldTransformMatrix;
uniform mat3 uTransformMatrix;
uniform vec4 uView;
uniform mat3 uStageToWorld;
uniform vec4 uNight;
${WORLD_DEPTH_GLSL}
void main() {
  vec2 g = aPosition.xy;
  float z = aPosition.z;
  vec2 p = g - z * uView.z * uView.xy;
  vec2 w = (uStageToWorld * uTransformMatrix * vec3(g, 1.0)).xy;
  float depth = dot(w, uView.xy) * uView.z + z + ${GLOW_NEAR.toFixed(2)};
  mat3 mvp = uProjectionMatrix * uWorldTransformMatrix * uTransformMatrix;
  float scale = 1.0 / length(uStageToWorld[0].xy);
  vec2 pixel = scale * vec2(abs(uProjectionMatrix[0][0]), abs(uProjectionMatrix[1][1]));
  float aimed = step(0.5, dot(aAim.xy, aAim.xy));
  float facing = dot(aAim.xy, uView.xy) * uView.z;
  float shown = mix(1.0, smoothstep(-0.05, 0.3, facing), aimed);
  float lit = mix(aAim.w, 1.0, uNight.y) * aAim.z * shown;
  vec2 center = (mvp * vec3(p, 1.0)).xy;
  gl_Position = vec4(center + aUv * aLook.a * pixel * step(0.001, lit), worldDepth(depth), 1.0);
  vUv = aUv;
  vTone = vec4(aLook.rgb, lit);
  vNight = uNight.y;
}`;

const fragment = `
in vec2 vUv;
in vec4 vTone;
in float vNight;
out vec4 finalColor;
void main() {
  float r = length(vUv);
  float soft = max(0.0, 1.0 - r);
  float halo = soft * soft * soft * vNight;
  float core = exp(-r * r * 46.0);
  float k = (halo + core * 0.9) * vTone.a;
  finalColor = vec4(mix(vTone.rgb, vec3(1.0, 0.97, 0.88), core * 0.6) * k, k);
}`;

export function glowArrays(sources: LightSource[]) {
  const n = sources.length,
    position = new Float32Array(n * 12),
    uv = new Float32Array(n * 8),
    look = new Float32Array(n * 16),
    aim = new Float32Array(n * 16),
    index = new Uint32Array(n * 6);
  sources.forEach((s, i) => {
    const { color, halo, shine } = LIGHT_LOOKS[s.tone];
    CORNERS.forEach(([u, v], c) => {
      const at = i * 4 + c;
      position.set([s.x, s.y, s.z], at * 3);
      uv.set([u, v], at * 2);
      look.set([...color, halo], at * 4);
      aim.set([s.aim?.x ?? 0, s.aim?.y ?? 0, shine, GLOW_DAY[s.tone]], at * 4);
    });
    index.set(
      [0, 1, 2, 0, 2, 3].map((c) => i * 4 + c),
      i * 6,
    );
  });
  return { position, uv, look, aim, index };
}

function glowGeometry(sources: LightSource[]) {
  const a = glowArrays(sources);
  return new Geometry({
    attributes: {
      aPosition: { buffer: a.position, format: 'float32x3' },
      aUv: { buffer: a.uv, format: 'float32x2' },
      aLook: { buffer: a.look, format: 'float32x4' },
      aAim: { buffer: a.aim, format: 'float32x4' },
    },
    indexBuffer: a.index,
  });
}

function glowMesh(sources: LightSource[]) {
  const shader = Shader.from({
    gl: { vertex: GLOW_VERTEX_SOURCE, fragment },
    resources: { view },
  });
  const mesh = new Mesh({ geometry: glowGeometry(sources), shader });
  mesh.state = Object.assign(State.for2d(), GLOW_STATE);
  mesh.blendMode = GLOW_STATE.blendMode;
  mesh.eventMode = 'none';
  return mesh;
}

export function createLightGlows(label: string) {
  const root = new Container({ label, eventMode: 'none' });
  let shown: unknown = null;
  return {
    root,
    show(sources: LightSource[], key: unknown = sources) {
      if (key === shown) return;
      shown = key;
      for (const child of root.removeChildren()) {
        (child as Mesh).geometry.destroy();
        child.destroy();
      }
      if (sources.length) root.addChild(glowMesh(sources));
    },
  };
}
export type LightGlows = ReturnType<typeof createLightGlows>;
