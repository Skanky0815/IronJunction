import { Matrix4, Mesh, Sphere } from 'three';
import type { BufferGeometry, Object3D, ShaderMaterial } from 'three';
import type { Container, WebGLRenderer } from 'pixi.js';
import { poseTableOf } from '../gpu/gpu-pose';
import type { PoseTable } from '../gpu/gpu-pose';
import type { ModelMesh } from './model-engine';
import { sameMatrix, worldSphere } from './three-cull';
import { createGeometries, refreshMoving } from './three-geometry';
import type { ModelGeometry } from './three-geometry';
import { createInstancer } from './three-instances';
import type { Group } from './three-instances';
import { createMaterials, poseSource } from './three-materials';
import type { SharedUniforms } from './three-materials';
import { groundTransform, placeModel, placementOf } from './three-placement';
import type { Placement } from './three-placement';

export type Live = {
  id: number;
  mesh: Mesh<BufferGeometry, ShaderMaterial>;
  entry: ModelGeometry;
  place: Placement;
  stamp: number;
  version: number;
  pose: PoseTable | null;
  posed: number;
  local: Sphere;
  sphere: Sphere;
  group: Group | null;
  list: Object3D[] | null;
};

const scratch = new Matrix4();
export const liveOf = (source: ModelMesh) => source.drawn as Live | null;

function ownPlacement(mesh: Mesh, place: Placement) {
  mesh.onBeforeRender = (_renderer, _scene, _camera, _geometry, material) => {
    const { uniforms } = material as ShaderMaterial;
    uniforms.uPlace.value.fromArray(place.uPlace);
    if (uniforms.uText) uniforms.uText.value = place.uText;
    (material as ShaderMaterial).uniformsNeedUpdate = true;
  };
}

function modelMesh(
  entry: ModelGeometry,
  material: ShaderMaterial,
  place: Placement,
) {
  const mesh = new Mesh(entry.geometry, material);
  if (entry.glow || entry.letters) ownPlacement(mesh, place);
  mesh.matrixAutoUpdate = false;
  mesh.matrixWorldAutoUpdate = false;
  mesh.castShadow = material.depthWrite;
  mesh.receiveShadow = true;
  return mesh;
}

function newLive(
  id: number,
  mesh: Live['mesh'],
  entry: ModelGeometry,
  place: Placement,
  pose: PoseTable | null,
): Live {
  return {
    id,
    mesh,
    entry,
    place,
    stamp: -1,
    version: 0,
    pose,
    posed: -1,
    local: entry.geometry.boundingSphere!,
    sphere: new Sphere(),
    group: null,
    list: null,
  };
}

function followPose(live: Live) {
  const { pose } = live;
  if (!pose || pose.version === live.posed) return false;
  live.posed = pose.version;
  live.local.center.fromArray(pose.bounds);
  live.local.radius = pose.bounds[3];
  return true;
}

export function syncLive(live: Live, matrix: Matrix4) {
  const moved = !sameMatrix(matrix, live.mesh.matrixWorld),
    posed = followPose(live),
    reshaped = refreshMoving(live.entry);
  if (moved) live.mesh.matrixWorld.copy(matrix);
  if (moved || posed || !live.version)
    worldSphere(live.sphere, live.local, live.mesh.matrixWorld);
  if (moved || posed || reshaped || !live.version) live.version++;
  return live;
}

function createParts(pixi: WebGLRenderer, shared: SharedUniforms) {
  const shadowBounds = new Sphere();
  return {
    materials: createMaterials(pixi, shared),
    geometries: createGeometries(),
    shadowBounds,
    instancer: createInstancer(shadowBounds),
    lives: new Map<ModelMesh, Live>(),
  };
}
type Parts = ReturnType<typeof createParts>;
type Look = { write: boolean; glow: boolean; letters: boolean };

function joinBatch(parts: Parts, source: ModelMesh, live: Live, look: Look) {
  const { geometry } = live.entry;
  if (live.pose || live.entry.moving) return null;
  const key = `${geometry.id}/${live.mesh.material.id}`;
  return parts.instancer.join(key, live, () => ({
    geometry,
    material: parts.materials.of(source, look, true),
    depth: live.entry.cut
      ? parts.materials.cutDepth(source)
      : parts.materials.batchDepth(),
    glow: look.glow,
    letters: look.letters,
    casts: look.write,
  }));
}

function createAdopter(parts: Parts) {
  const { materials, geometries, lives } = parts;
  let ids = 0;
  return (source: ModelMesh) => {
    const entry = geometries.of(source.geometry),
      look = {
        write: source.state.depthMask,
        glow: entry.glow,
        letters: entry.letters,
      },
      place = placementOf(source),
      mesh = modelMesh(entry, materials.of(source, look), place),
      pose = poseSource(source),
      table = (pose && poseTableOf(pose)) ?? null;
    if (pose) mesh.customDepthMaterial = materials.depthOf(pose);
    else if (entry.cut) mesh.customDepthMaterial = materials.cutDepth(source);
    const live = newLive(++ids, mesh, entry, place, table);
    lives.set(source, live);
    source.drawn = live;
    const leave = joinBatch(parts, source, live, look);
    source.once('destroyed', () => {
      lives.delete(source);
      source.drawn = null;
      leave?.();
    });
    return live;
  };
}

function modelCounts({ lives, geometries, materials, instancer }: Parts) {
  return {
    meshes: lives.size,
    geometries: geometries.count(),
    materials: materials.count(),
    ...instancer.counts(),
  };
}

function disposeParts({ instancer, materials, geometries, lives }: Parts) {
  instancer.dispose();
  materials.dispose();
  geometries.dispose();
  for (const source of lives.keys()) source.drawn = null;
  lives.clear();
}

export function createModels(
  pixi: WebGLRenderer,
  shared: SharedUniforms,
  root: Container,
) {
  const parts = createParts(pixi, shared),
    adopt = createAdopter(parts),
    { instancer, shadowBounds } = parts;
  return {
    instancer,
    shadowBounds,
    refresh: parts.materials.refresh,
    texture: parts.materials.texture,
    sync(source: ModelMesh, stamp: number) {
      const live = liveOf(source) ?? adopt(source);
      live.stamp = stamp;
      live.mesh.frustumCulled = live.entry.uploaded;
      placeModel(scratch, groundTransform(source, root), live.place);
      return syncLive(live, scratch);
    },
    counts: () => modelCounts(parts),
    dispose: () => disposeParts(parts),
  };
}
