import {
  BufferImageSource,
  Geometry,
  Mesh,
  Shader,
  Texture,
  UniformGroup,
} from 'pixi.js';
import { TERRAIN_FRAGMENT, TERRAIN_VERTEX } from './terrain-shader';
import { view } from '../gpu/gpu-model';
import {
  TERRAIN_FALLBACK,
  TERRAIN_MATERIALS,
  TERRAIN_TILE_METERS,
} from './terrain-materials';
import type { TerrainTextures } from './terrain-materials';
import type { TerrainWeights } from './terrain-weights';

export type TerrainLook = {
  edgeScale: number;
  edgeStrength: number;
  exposure: number;
};
export const DEFAULT_LOOK: TerrainLook = {
  edgeScale: 5,
  edgeStrength: 1.1,
  exposure: 1.05,
};

function weightTexture(weights: TerrainWeights, layer: number) {
  const source = new BufferImageSource({
    resource: weights.layers[layer],
    width: weights.width,
    height: weights.height,
    format: 'rgba8unorm',
    alphaMode: 'no-premultiply-alpha',
  });
  source.style.addressMode = 'clamp-to-edge';
  source.style.scaleMode = 'linear';
  return source;
}

function quad({ left, top, right, bottom }: TerrainWeights['bounds']) {
  return new Geometry({
    attributes: {
      aPosition: {
        buffer: new Float32Array([
          left,
          top,
          right,
          top,
          right,
          bottom,
          left,
          bottom,
        ]),
        format: 'float32x2',
      },
    },
    indexBuffer: new Uint32Array([0, 1, 2, 0, 2, 3]),
  });
}

function tint(color: number) {
  return new Float32Array([
    ((color >> 16) & 255) / 255,
    ((color >> 8) & 255) / 255,
    (color & 255) / 255,
  ]);
}

function materialResources(textures: TerrainTextures) {
  const uniforms: Record<string, { value: Float32Array; type: 'vec3<f32>' }> =
      {},
    samplers: Record<string, unknown> = {};
  TERRAIN_MATERIALS.forEach((kind, i) => {
    const texture = textures[kind];
    samplers[`uMat${i}`] = (texture ?? Texture.WHITE).source;
    uniforms[`uTint${i}`] = {
      value: texture ? tint(0xffffff) : tint(TERRAIN_FALLBACK[kind]),
      type: 'vec3<f32>',
    };
  });
  return { uniforms, samplers };
}

const vec4 = (...v: number[]) => ({
  value: new Float32Array(v),
  type: 'vec4<f32>' as const,
});

function terrainUniforms(
  { left, top, right, bottom }: TerrainWeights['bounds'],
  look: TerrainLook,
  textures: TerrainTextures,
  fade: number,
) {
  return new UniformGroup({
    uBounds: vec4(left, top, right - left, bottom - top),
    uLook: vec4(
      TERRAIN_TILE_METERS,
      look.edgeScale,
      look.edgeStrength,
      look.exposure,
    ),
    uTurn: vec4(0, 1, 1, 1),
    uEdge: vec4(0.1, 0.3, 1, 0.9),
    uExtra: vec4(fade, 0.9, 0, 0),
    ...materialResources(textures).uniforms,
  });
}

export function terrainShader(
  weights: TerrainWeights,
  textures: TerrainTextures,
  options: { fade?: number; vertex?: string } = {},
  look: TerrainLook = DEFAULT_LOOK,
) {
  const { fade = 0, vertex = TERRAIN_VERTEX } = options;
  return Shader.from({
    gl: { vertex, fragment: TERRAIN_FRAGMENT },
    resources: {
      view,
      terrain: terrainUniforms(weights.bounds, look, textures, fade),
      uWeights: weightTexture(weights, 0),
      ...materialResources(textures).samplers,
    },
  });
}

export function createTerrainMesh(
  weights: TerrainWeights,
  textures: TerrainTextures,
  fade = 0,
) {
  const mesh = new Mesh({
    geometry: quad(weights.bounds),
    shader: terrainShader(weights, textures, { fade }),
    label: 'terrain',
  });
  mesh.eventMode = 'none';
  return mesh;
}
