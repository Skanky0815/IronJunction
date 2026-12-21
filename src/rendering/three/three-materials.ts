import {
  DoubleSide,
  type Texture as NativeTexture,
  LessDepth,
  MeshDepthMaterial,
  ShaderMaterial,
  UniformsLib,
  UniformsUtils,
  Vector4,
} from 'three';
import type { IUniform } from 'three';
import { Texture } from '../scene';
import type { TextureSource } from '../scene';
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

export type ModelLook = {
  cab?: boolean;
  write: boolean;
  glow: boolean;
  letters: boolean;
};
type Extras = { pose?: NativeTexture; letters?: NativeTexture[] };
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

const textures = { of: (source: TextureSource) => source.native };

export const poseSource = (mesh: ModelMesh) =>
  (mesh.shader!.resources as Record<string, TextureSource | undefined>).uPose;

function depthMaterial(pose: NativeTexture) {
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

function cutDepthMaterial(textures: NativeTexture[]) {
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

const letterUniforms = (letters?: NativeTexture[]) =>
  letters && {
    uAtlas: { value: letters[0] },
    uNumbers: { value: letters[1] },
    uText: { value: 0 },
  };

function modelDefines(look: ModelLook, pose: boolean, letters: boolean) {
  return {
    ...(look.cab && { MODEL_CAB: 1 }),
    ...(look.glow && { MODEL_GLOW: 1 }),
    ...(pose && { MODEL_POSE: 1 }),
    ...(letters && { MODEL_LETTERS: 1 }),
  };
}
function build(
  textures: NativeTexture[],
  look: ModelLook,
  shared: SharedUniforms,
  { pose, letters }: Extras,
) {
  return new ShaderMaterial({
    vertexShader: THREE_MODEL_VERTEX,
    fragmentShader: THREE_MODEL_FRAGMENT,
    defines: modelDefines(look, !!pose, !!letters),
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
  const cached = <T extends ShaderMaterial | MeshDepthMaterial>(
    key: string,
    pose: TextureSource | undefined,
    make: () => T,
  ) => {
    const existing = cache.get(key) as T | undefined;
    if (existing) return existing;
    const material = make();
    cache.set(key, material);
    if (pose)
      pose.once('destroy', () => {
        if (cache.delete(key)) material.dispose();
      });
    return material;
  };
  return { cache, cached };
}

type Externals = typeof textures;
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

export function createMaterials(shared: SharedUniforms) {
  const externals = textures,
    { cache, cached } = createCache();
  return {
    texture: externals.of,
    count: () => cache.size,
    of(mesh: ModelMesh, look: ModelLook, batched = false) {
      const used = sources(mesh),
        pose = poseSource(mesh),
        letters = look.letters ? letterSources(mesh) : undefined,
        looks = `${!!look.cab}/${look.write}/${look.glow}/${look.letters}/${batched}/${pose?.uid ?? ''}`;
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
