import { Mesh } from 'three';
import type { Material, ShaderMaterial } from 'three';
import type { Container, TextureSource, WebGLRenderer } from 'pixi.js';
import type { ModelMesh } from './model-engine';
import { createGeometries, refreshMoving } from './three-geometry';
import type { ModelGeometry } from './three-geometry';
import { createMaterials, poseSource } from './three-materials';
import { poseTableOf } from '../gpu/gpu-pose';
import type { SharedUniforms } from './three-materials';
import { groundTransform, placeModel, placementOf } from './three-placement';
import type { Placement } from './three-placement';

type Live = {
  mesh: Mesh;
  entry: ModelGeometry;
  place: Placement;
  stamp: number;
  bounds: Float32Array | null;
};

function fitBounds({ mesh, bounds }: Live) {
  const sphere = mesh.geometry.boundingSphere;
  if (!bounds || !sphere) return;
  sphere.center.fromArray(bounds);
  sphere.radius = bounds[3];
}

function glowPlacement(mesh: Mesh, place: Placement) {
  mesh.onBeforeRender = (_renderer, _scene, _camera, _geometry, material) => {
    const shader = material as ShaderMaterial;
    shader.uniforms.uPlace.value.fromArray(place.uPlace);
    shader.uniformsNeedUpdate = true;
  };
}

function modelMesh(
  entry: ModelGeometry,
  material: ShaderMaterial,
  place: Placement,
) {
  const mesh = new Mesh(entry.geometry, material);
  if (entry.glow) glowPlacement(mesh, place);
  mesh.matrixAutoUpdate = false;
  mesh.matrixWorldAutoUpdate = false;
  mesh.castShadow = material.depthWrite;
  mesh.receiveShadow = true;
  return mesh;
}

function posedBounds(
  source: ModelMesh,
  mesh: Mesh,
  depthOf: (pose: TextureSource) => Material,
) {
  const pose = poseSource(source);
  if (!pose) return null;
  mesh.customDepthMaterial = depthOf(pose);
  return poseTableOf(pose)?.bounds ?? null;
}

function createAdopter(pixi: WebGLRenderer, shared: SharedUniforms) {
  const materials = createMaterials(pixi, shared),
    geometries = createGeometries(),
    lives = new Map<ModelMesh, Live>();
  const adopt = (source: ModelMesh) => {
    const entry = geometries.of(source.geometry),
      look = { write: source.state.depthMask, glow: entry.glow },
      place = placementOf(source),
      mesh = modelMesh(entry, materials.of(source, look), place);
    const bounds = posedBounds(source, mesh, materials.depthOf);
    lives.set(source, { mesh, entry, place, stamp: -1, bounds });
    source.once('destroyed', () => lives.delete(source));
    return lives.get(source)!;
  };
  return {
    refresh: materials.refresh,
    lives,
    adopt,
    counts: () => ({
      meshes: lives.size,
      geometries: geometries.count(),
      materials: materials.count(),
    }),
    dispose() {
      materials.dispose();
      geometries.dispose();
      lives.clear();
    },
  };
}

export function createModels(
  pixi: WebGLRenderer,
  shared: SharedUniforms,
  root: Container,
) {
  const { lives, adopt, ...rest } = createAdopter(pixi, shared);
  return {
    ...rest,
    current: (source: ModelMesh, stamp: number) =>
      lives.get(source)?.stamp === stamp,
    sync(source: ModelMesh, stamp: number) {
      const live = lives.get(source) ?? adopt(source),
        ground = groundTransform(source, root);
      live.stamp = stamp;
      live.mesh.frustumCulled = live.entry.uploaded;
      placeModel(live.mesh.matrixWorld, ground, live.place);
      refreshMoving(live.entry);
      fitBounds(live);
      return live.mesh;
    },
    meshOf: (source: ModelMesh) => lives.get(source)!.mesh,
  };
}
