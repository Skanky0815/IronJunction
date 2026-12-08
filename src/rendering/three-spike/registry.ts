// SPIKE (?engine=three): collects the geometry of the Pixi GPU models so that
// the Three.js bridge can draw them. No three import here; the normal game only
// pays for a boolean check.
import type { Geometry, Mesh, Shader, Texture } from 'pixi.js';
import type { ModelArrays } from '../gpu/gpu-faces';

const params = () =>
  typeof window === 'undefined'
    ? new URLSearchParams()
    : new URLSearchParams(window.location.search);

export const threeEngine = params().get('engine') === 'three';
export const threeShadows = params().get('schatten') !== 'aus';
export const threeShadowMapSize = Number(params().get('schattenkarte')) || 4096;

export type SpikeArrays = {
  arrays: ModelArrays;
  textures: (Texture | undefined)[];
};
export type SpikeMesh = {
  mesh: Mesh<Geometry, Shader>;
  geometry: Geometry;
  write: boolean;
};
export type SpikeRelief = { position: Float32Array; index: Uint32Array };

export const spikeArrays = new WeakMap<Geometry, SpikeArrays>();
export const spikeAdded: SpikeMesh[] = [];
export const spikeReliefs: SpikeRelief[] = [];
export const spikeStats = { vertices: 0, indices: 0, geometries: 0, meshes: 0 };

export function captureArrays(
  geometry: Geometry,
  arrays: ModelArrays,
  textures: (Texture | undefined)[],
) {
  spikeArrays.set(geometry, { arrays, textures });
  spikeStats.vertices += arrays.position.length / 3;
  spikeStats.indices += arrays.index.length;
  spikeStats.geometries++;
}

export function captureMesh(mesh: Mesh<Geometry, Shader>, write: boolean) {
  if (!spikeArrays.has(mesh.geometry)) return;
  mesh.renderable = false;
  spikeAdded.push({ mesh, geometry: mesh.geometry, write });
  spikeStats.meshes++;
}
