import {
  DoubleSide,
  ExternalTexture,
  LessDepth,
  MeshDepthMaterial,
  ShaderMaterial,
  UniformsLib,
  UniformsUtils,
  Vector4,
} from 'three';
import type { IUniform } from 'three';
import { Texture } from 'pixi.js';
import type { TextureSource, WebGLRenderer } from 'pixi.js';
import {
  CUTOUT_SAMPLE,
  MATERIAL_SAMPLERS,
  SAMPLE_MATERIAL,
  SAMPLERS,
} from '../gpu/gpu-shader';
import type { ModelMesh } from './model-engine';
import {
  POSE_DEPTH_HEAD,
  POSE_POINT,
  THREE_MODEL_FRAGMENT,
  THREE_MODEL_VERTEX,
} from './three-shader';

export type ModelLook = { write: boolean; glow: boolean; letters: boolean };
type Extras = { pose?: ExternalTexture; letters?: ExternalTexture[] };
export type SharedUniforms = Record<
  | 'uSun'
  | 'uDay'
  | 'uNight'
  | 'uShade'
  | 'uLightTone'
  | 'uLightAim'
  | 'uLightArea'
  | 'uHaze',
  IUniform
>;

export const sharedUniforms = (): SharedUniforms => ({
  uSun: { value: new Vector4() },
  uDay: { value: new Vector4() },
  uNight: { value: new Vector4() },
  uShade: { value: 0 },
  uLightTone: { value: null },
  uLightAim: { value: null },
  uLightArea: { value: new Vector4() },
  uHaze: { value: new Vector4() },
});

function sources(mesh: ModelMesh) {
  const resources = mesh.shader!.resources as Record<string, TextureSource>;
  return Array.from(
    { length: SAMPLERS },
    (_, i) => resources[`uT${i}`] ?? Texture.EMPTY.source,
  );
}

function letterSources(mesh: ModelMesh) {
  const resources = mesh.shader!.resources as Record<string, TextureSource>;
  return [resources.uAtlas, resources.uNumbers];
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

export const poseSource = (mesh: ModelMesh) =>
  (mesh.shader!.resources as Record<string, TextureSource | undefined>).uPose;

function depthMaterial(pose: ExternalTexture) {
  const material = new MeshDepthMaterial();
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uPose = { value: pose };
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `${POSE_DEPTH_HEAD}\n#include <common>`)
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>${POSE_POINT}`,
      );
  };
  material.customProgramCacheKey = () => 'model-pose';
  return material;
}

const batchDepthMaterial = () => new MeshDepthMaterial();

const CUT_VARYINGS = 'varying vec2 vCutUv;\nvarying float vTex;';

function cutDepthMaterial(textures: ExternalTexture[]) {
  const material = new MeshDepthMaterial();
  material.onBeforeCompile = (shader) => {
    textures.forEach((t, i) => (shader.uniforms[`uT${i}`] = { value: t }));
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `attribute vec4 aMaterial;\n${CUT_VARYINGS}\n#include <common>`,
      )
      .replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nvCutUv = uv;\nvTex = floor(aMaterial.x + 0.5);',
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `${MATERIAL_SAMPLERS}\n${SAMPLE_MATERIAL}\n${CUT_VARYINGS}\n#include <common>`,
      )
      .replace(
        'void main() {',
        `void main() {\n${CUTOUT_SAMPLE.replaceAll('vUv', 'vCutUv')}`,
      );
  };
  material.customProgramCacheKey = () => 'model-cut';
  return material;
}

const letterUniforms = (letters?: ExternalTexture[]) =>
  letters && {
    uAtlas: { value: letters[0] },
    uNumbers: { value: letters[1] },
    uText: { value: 0 },
  };

function build(
  textures: ExternalTexture[],
  look: ModelLook,
  shared: SharedUniforms,
  { pose, letters }: Extras,
) {
  return new ShaderMaterial({
    vertexShader: THREE_MODEL_VERTEX,
    fragmentShader: THREE_MODEL_FRAGMENT,
    defines: {
      ...(look.glow && { MODEL_GLOW: 1 }),
      ...(pose && { MODEL_POSE: 1 }),
      ...(letters && { MODEL_LETTERS: 1 }),
    },
    uniforms: {
      ...UniformsUtils.clone(UniformsLib.lights),
      ...Object.fromEntries(textures.map((t, i) => [`uT${i}`, { value: t }])),
      uPlace: { value: new Vector4() },
      ...(pose && { uPose: { value: pose } }),
      ...letterUniforms(letters),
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

function createCache() {
  const cache = new Map<string, ShaderMaterial | MeshDepthMaterial>();
  const drop = (pose: TextureSource) => {
    for (const [key, material] of cache) {
      if (!key.endsWith(`/${pose.uid}`)) continue;
      material.dispose();
      cache.delete(key);
    }
  };
  const cached = <T extends ShaderMaterial | MeshDepthMaterial>(
    key: string,
    pose: TextureSource | undefined,
    make: () => T,
  ) => {
    let material = cache.get(key) as T | undefined;
    if (!material) {
      material = make();
      cache.set(key, material);
      if (pose) pose.once('destroy', () => drop(pose));
    }
    return material;
  };
  return { cache, cached };
}

type Externals = ReturnType<typeof createExternals>;
type Cached = ReturnType<typeof createCache>['cached'];

function depths(externals: Externals, cached: Cached) {
  return {
    cutDepth(mesh: ModelMesh) {
      const used = sources(mesh);
      return cached(
        `depth/cut/${used.map((s) => s.uid).join(',')}`,
        undefined,
        () => cutDepthMaterial(used.map(externals.of)),
      );
    },
    depthOf: (pose: TextureSource) =>
      cached(`depth/${pose.uid}`, pose, () =>
        depthMaterial(externals.of(pose)),
      ),
  };
}

export function createMaterials(pixi: WebGLRenderer, shared: SharedUniforms) {
  const externals = createExternals(pixi),
    { cache, cached } = createCache();
  return {
    refresh: externals.refresh,
    texture: externals.of,
    count: () => cache.size,
    of(mesh: ModelMesh, look: ModelLook, batched = false) {
      const used = sources(mesh),
        pose = poseSource(mesh),
        letters = look.letters ? letterSources(mesh) : undefined,
        looks = `${look.write}/${look.glow}/${look.letters}/${batched}/${pose?.uid ?? ''}`;
      return cached(`${used.map((s) => s.uid).join(',')}/${looks}`, pose, () =>
        build(used.map(externals.of), look, shared, {
          pose: pose && externals.of(pose),
          letters: letters?.map(externals.of),
        }),
      );
    },
    batchDepth: () => cached('depth/batch', undefined, batchDepthMaterial),
    ...depths(externals, cached),
    dispose() {
      for (const material of cache.values()) material.dispose();
      cache.clear();
    },
  };
}
