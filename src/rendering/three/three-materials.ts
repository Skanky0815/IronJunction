import {
  DoubleSide,
  ExternalTexture,
  LessDepth,
  ShaderMaterial,
  UniformsLib,
  UniformsUtils,
  Vector4,
} from 'three';
import type { IUniform } from 'three';
import { Texture } from 'pixi.js';
import type { TextureSource, WebGLRenderer } from 'pixi.js';
import { SAMPLERS } from '../gpu/gpu-shader';
import type { ModelMesh } from './model-engine';
import { THREE_MODEL_FRAGMENT, THREE_MODEL_VERTEX } from './three-shader';

export type ModelLook = { write: boolean; glow: boolean };
export type SharedUniforms = Record<
  'uSun' | 'uDay' | 'uNight' | 'uShade',
  IUniform
>;

export const sharedUniforms = (): SharedUniforms => ({
  uSun: { value: new Vector4() },
  uDay: { value: new Vector4() },
  uNight: { value: new Vector4() },
  uShade: { value: 0 },
});

function sources(mesh: ModelMesh) {
  const resources = mesh.shader!.resources as Record<string, TextureSource>;
  return Array.from(
    { length: SAMPLERS },
    (_, i) => resources[`uT${i}`] ?? Texture.EMPTY.source,
  );
}

function createExternals(pixi: WebGLRenderer) {
  const known = new Map<TextureSource, ExternalTexture>();
  const handle = (source: TextureSource) => {
    source._gcLastUsed = pixi.gc.now;
    return pixi.texture.getGlSource(source).texture;
  };
  return {
    of(source: TextureSource) {
      let texture = known.get(source);
      if (!texture) {
        texture = new ExternalTexture(handle(source));
        known.set(source, texture);
        source.once('destroy', () => known.delete(source));
      }
      return texture;
    },
    refresh() {
      for (const [source, texture] of known)
        texture.sourceTexture = handle(source);
    },
  };
}

function build(
  textures: ExternalTexture[],
  look: ModelLook,
  shared: SharedUniforms,
) {
  return new ShaderMaterial({
    vertexShader: THREE_MODEL_VERTEX,
    fragmentShader: THREE_MODEL_FRAGMENT,
    defines: look.glow ? { MODEL_GLOW: 1 } : {},
    uniforms: {
      ...UniformsUtils.clone(UniformsLib.lights),
      ...Object.fromEntries(textures.map((t, i) => [`uT${i}`, { value: t }])),
      uPlace: { value: new Vector4() },
      ...shared,
    },
    lights: true,
    side: DoubleSide,
    depthFunc: LessDepth,
    transparent: !look.write,
    depthWrite: look.write,
    premultipliedAlpha: true,
  });
}

export function createMaterials(pixi: WebGLRenderer, shared: SharedUniforms) {
  const externals = createExternals(pixi),
    cache = new Map<string, ShaderMaterial>();
  return {
    refresh: externals.refresh,
    count: () => cache.size,
    of(mesh: ModelMesh, look: ModelLook) {
      const used = sources(mesh),
        key = `${used.map((s) => s.uid).join(',')}/${look.write}/${look.glow}`;
      let material = cache.get(key);
      if (!material) {
        material = build(used.map(externals.of), look, shared);
        cache.set(key, material);
      }
      return material;
    },
    dispose() {
      for (const material of cache.values()) material.dispose();
      cache.clear();
    },
  };
}
