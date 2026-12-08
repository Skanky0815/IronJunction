import { vegetationHeight } from '../vegetation-orientation';
import {
  Container,
  Geometry,
  Matrix,
  Mesh,
  Shader,
  State,
  Texture,
  UniformGroup,
} from 'pixi.js';
import type { MaterialPalette } from '../coal-materials';
import type { MaterialKind } from '../modular/assembly';
import { HEIGHT_SLANT } from '../modular/assembly';
import {
  layerCoplanar,
  materialGroups,
  meshLayers,
  modelArrays,
} from './gpu-faces';
import type { GpuFace } from './gpu-faces';
import { modelFragment, modelVertex, SAMPLERS } from './gpu-shader';
import { releaseAfterUpload } from './gpu-release';
import {
  captureArrays,
  captureMesh,
  threeEngine,
} from '../three-spike/registry';

const live = { sin: 0, cos: 1, slant: HEIGHT_SLANT };
export const view = new UniformGroup({
  uView: {
    value: new Float32Array([0, 1, HEIGHT_SLANT, 0]),
    type: 'vec4<f32>',
  },
  uStageToWorld: { value: new Matrix(), type: 'mat3x3<f32>' },
  uSun: { value: new Float32Array([-0.4, -0.5, 0.76, 1]), type: 'vec4<f32>' },
  uDay: { value: new Float32Array([1, 1, 1, 0.45]), type: 'vec4<f32>' },
  uNight: { value: new Float32Array([0, 0, 0, 0]), type: 'vec4<f32>' },
});
type Camera = { scale: number; tx: number; ty: number };
export function setGpuCamera({ scale, tx, ty }: Camera, rotation: number) {
  const m = view.uniforms.uStageToWorld as Matrix,
    c = Math.cos(rotation) / scale,
    s = Math.sin(rotation) / scale;
  m.set(c, -s, s, c, -(c * tx + s * ty), -(-s * tx + c * ty));
  view.update();
}
let viewKey = '';
export function setGpuView(rotation: number, elevation: number) {
  const slant = Math.max(0, Math.cos(elevation) / Math.sin(elevation));
  const v = view.uniforms.uView as Float32Array,
    sin = Math.sin(rotation),
    cos = Math.cos(rotation);
  const height = vegetationHeight(elevation),
    key = `${rotation}/${elevation}`;
  if (key === viewKey) return false;
  viewKey = key;
  Object.assign(live, { sin, cos, slant });
  v.set([sin, cos, slant, height]);
  view.update();
  return true;
}
export const gpuView = () => live;
export const liveProject = (p: { x: number; y: number; z: number }) => ({
  x: p.x - p.z * live.slant * live.sin,
  y: p.y - p.z * live.slant * live.cos,
});

export function geometryOf(
  faces: GpuFace[],
  slots: MaterialKind[],
  glow = false,
  palette: MaterialPalette = {},
) {
  const b = modelArrays(faces, slots, glow);
  const geometry = new Geometry({
    attributes: {
      aPosition: { buffer: b.position, format: 'float32x3' },
      aNormal: { buffer: b.normal, format: 'snorm8x4' },
      aColor: { buffer: b.color, format: 'unorm8x4' },
      aUv: { buffer: b.uv, format: 'float32x2' },
      aMaterial: { buffer: b.material, format: 'float32x4' },
      aOverlay: { buffer: b.overlay, format: 'unorm8x4' },
      ...(glow && { aGlow: { buffer: b.glow, format: 'float32x4' } }),
    },
    indexBuffer: b.index,
  });
  if (!threeEngine) return releaseAfterUpload(geometry);
  captureArrays(
    geometry,
    b,
    slots.map((kind) => palette[kind] ?? undefined),
  );
  return geometry;
}

function textures(slots: MaterialKind[], materials: MaterialPalette) {
  return Object.fromEntries(
    Array.from({ length: SAMPLERS }, (_, i) => [
      `uT${i}`,
      (materials[slots[i]] ?? Texture.EMPTY).source,
    ]),
  );
}

function depthState(write: boolean) {
  const state = State.for2d();
  state.depthTest = true;
  state.depthMask = write;
  return state;
}

export function layerMesh(geometry: Geometry, shader: Shader, write: boolean) {
  const mesh = new Mesh({ geometry, shader });
  mesh.state = depthState(write);
  if (threeEngine) captureMesh(mesh, write);
  return mesh;
}

type Group = {
  palette: MaterialPalette;
  faces: GpuFace[];
  slots: MaterialKind[];
  shader: (glow: boolean) => Shader;
};
function addGroup(root: Container, { faces, slots, shader, palette }: Group) {
  for (const layer of meshLayers(faces))
    root.addChild(
      layerMesh(
        geometryOf(layer.faces, slots, layer.glow, palette),
        shader(layer.glow),
        layer.write,
      ),
    );
}

export function shaderCache(place: UniformGroup) {
  const shaders = new Map<string, Shader>();
  return (slots: MaterialKind[], palette: MaterialPalette, glow = false) => {
    const key =
      slots.map((k) => `${k}:${palette[k]?.uid ?? 0}`).join(',') + `/${glow}`;
    let shader = shaders.get(key);
    if (!shader) {
      shader = Shader.from({
        gl: { vertex: modelVertex(glow), fragment: modelFragment(glow) },
        resources: { view, place, ...textures(slots, palette) },
      });
      shaders.set(key, shader);
    }
    return shader;
  };
}

function clearMeshes(root: Container) {
  for (const child of root.removeChildren()) {
    if (child instanceof Mesh) child.geometry.destroy();
    child.destroy();
  }
}

export function createGpuModel(materials: MaterialPalette = {}, lift = 0) {
  const root = new Container(),
    place = modelPlacement(lift),
    shaderFor = shaderCache(place);
  const setFaces = (faces: GpuFace[], palette = materials) => {
    clearMeshes(root);
    for (const { faces: group, slots } of materialGroups(
      layerCoplanar(faces),
      palette,
    ))
      addGroup(root, {
        palette,
        faces: group,
        slots,
        shader: (glow) => shaderFor(slots, palette, glow),
      });
  };
  const placeAt = placementUpdater(place);
  return {
    root,
    setFaces,
    place: placeAt,
    roll: (angle: number, x: number, z: number) =>
      rollModel(place, angle, x, z),
  };
}
export function placementUpdater(place: UniformGroup) {
  let placed = '';
  return (x: number, y: number, yaw: number) => {
    const key = `${x}/${y}/${yaw}`;
    if (key === placed) return false;
    placed = key;
    (place.uniforms.uPlace as Float32Array).set([x, y, yaw, 1]);
    place.update();
    return true;
  };
}

function rollModel(place: UniformGroup, angle: number, x: number, z: number) {
  (place.uniforms.uRoll as Float32Array).set([
    Math.cos(angle),
    Math.sin(angle),
    x,
    z,
  ]);
  place.update();
}

export function modelPlacement(lift: number) {
  return new UniformGroup({
    uPlace: { value: new Float32Array([0, 0, 0, 1]), type: 'vec4<f32>' },
    uLift: { value: lift, type: 'f32' },
    uRoll: { value: new Float32Array([1, 0, 0, 0]), type: 'vec4<f32>' },
  });
}
