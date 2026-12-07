import { WORLD_DEPTH_GLSL } from './gpu-depth';
import { Container, Geometry, Mesh, Shader, State } from 'pixi.js';
import type { Vec3 } from '../modular/assembly';
import { view } from './gpu-model';

const RADIUS = 5.5;
const vertex = `
in vec3 aPosition;
in vec2 aUv;
out vec2 vUv;
uniform mat3 uProjectionMatrix;
uniform mat3 uWorldTransformMatrix;
uniform mat3 uTransformMatrix;
uniform vec4 uView;
uniform mat3 uStageToWorld;
${WORLD_DEPTH_GLSL}
void main() {
  vec2 g = aPosition.xy;
  float z = aPosition.z;
  vec2 p = g - z * uView.z * uView.xy;
  vec2 w = (uStageToWorld * uTransformMatrix * vec3(g, 1.0)).xy;
  float depth = (w.x * uView.x + w.y * uView.y) * uView.z + z;
  mat3 mvp = uProjectionMatrix * uWorldTransformMatrix * uTransformMatrix;
  gl_Position = vec4((mvp * vec3(p, 1.0)).xy, worldDepth(depth), 1.0);
  vUv = aUv;
}`;
const fragment = `
in vec2 vUv;
out vec4 finalColor;
uniform vec4 uNight;
void main() {
  float fall = max(0.0, 1.0 - length(vUv));
  float k = fall * fall * uNight.y * 0.42;
  finalColor = vec4(vec3(1.0, 0.78, 0.45) * k, k);
}`;

function poolGeometry(sites: Vec3[]) {
  const position: number[] = [],
    uv: number[] = [],
    index: number[] = [];
  sites.forEach((s, i) => {
    for (const [u, v] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ]) {
      position.push(s.x + u * RADIUS, s.y + v * RADIUS, s.z);
      uv.push(u, v);
    }
    index.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3);
  });
  return new Geometry({
    attributes: {
      aPosition: { buffer: new Float32Array(position), format: 'float32x3' },
      aUv: { buffer: new Float32Array(uv), format: 'float32x2' },
    },
    indexBuffer: new Uint32Array(index),
  });
}

function poolMesh(sites: Vec3[]) {
  const shader = Shader.from({ gl: { vertex, fragment }, resources: { view } });
  const mesh = new Mesh({ geometry: poolGeometry(sites), shader });
  const state = State.for2d();
  state.depthTest = true;
  state.depthMask = false;
  state.blendMode = 'add';
  mesh.state = state;
  mesh.blendMode = 'add';
  mesh.eventMode = 'none';
  return mesh;
}

export function createLightPools() {
  const root = new Container({ label: 'light-pools', eventMode: 'none' }),
    sites: Vec3[] = [];
  let built = 0;
  const add = (more: Vec3[]) => sites.push(...more);
  const update = () => {
    if (built === sites.length) return;
    built = sites.length;
    for (const child of root.removeChildren()) child.destroy(true);
    if (sites.length) root.addChild(poolMesh(sites));
  };
  return { root, add, update };
}
