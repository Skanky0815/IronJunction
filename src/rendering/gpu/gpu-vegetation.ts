import { WORLD_DEPTH_GLSL } from './gpu-depth';
import {
  Container,
  Geometry,
  Mesh,
  Shader,
  State,
  UniformGroup,
} from 'pixi.js';
import type { Rectangle, Texture } from 'pixi.js';
import { view } from './gpu-model';
import { HAZE_GLSL } from '../lights/light-shader';
import { releaseAfterUpload } from './gpu-release';
import { CARD_ALPHA } from '../vegetation-orientation';
import { CLEARING_GRAIN, clearing, clearingGlsl } from '../vegetation-clearing';

const vertex = `
in vec3 aSite;
in vec2 aCorner;
in vec2 aUv;
out vec2 vUv;
out float vFade;
out float vFar;
uniform mat3 uProjectionMatrix;
uniform mat3 uWorldTransformMatrix;
uniform mat3 uTransformMatrix;
uniform vec4 uView;
uniform mat3 uStageToWorld;
${WORLD_DEPTH_GLSL}
${clearingGlsl('(mvp * vec3(P, 1.0)).xy', 'mat3 mvp')}
void main() {
  vec2 aBase = aSite.xy;
  vec2 c = aCorner * aSite.z * vec2(1.0, uView.w);
  vec2 offset = vec2(c.x * uView.y + c.y * uView.x, -c.x * uView.x + c.y * uView.y);
  float depth = (aBase.x * uView.x + aBase.y * uView.y) * uView.z;
  mat3 mvp = uProjectionMatrix * uWorldTransformMatrix * uTransformMatrix;
  gl_Position = vec4((mvp * vec3(aBase + offset, 1.0)).xy, worldDepth(depth), 1.0);
  vUv = aUv;
  vFade = clearingFade(aBase, aSite.z, uView, mvp);
  vFar = (mvp * vec3(aBase, 1.0)).y * 0.5 + 0.5;
}`;
const fragment = `
in vec2 vUv;
in float vFade;
in float vFar;
out vec4 finalColor;
uniform sampler2D uTexture;
uniform vec4 uDay;
${HAZE_GLSL}
void main() {
  vec4 color = texture(uTexture, vUv);
  if (color.a < ${CARD_ALPHA}) discard;
  ${CLEARING_GRAIN}
  finalColor = vec4(hazed(color.rgb * uDay.rgb, vFar), color.a);
}`;

export type VegetationInstance = { x: number; y: number; scale: number };
type Prototype = { texture: Texture; bounds: Rectangle };

function corners({ bounds: b }: Prototype) {
  return {
    corner: new Float32Array([
      b.x,
      b.y,
      b.x + b.width,
      b.y,
      b.x + b.width,
      b.y + b.height,
      b.x,
      b.y + b.height,
    ]),
    uv: new Float32Array([0, 0, 1, 0, 1, 1, 0, 1]),
    index: new Uint16Array([0, 1, 2, 0, 2, 3]),
  };
}

export function siteBuffer(sites: VegetationInstance[]) {
  const data = new Float32Array(sites.length * 3);
  sites.forEach((site, i) => data.set([site.x, site.y, site.scale], i * 3));
  return data;
}

function vegetationGeometry(prototype: Prototype, sites: VegetationInstance[]) {
  const { corner, uv, index } = corners(prototype),
    buffer = siteBuffer(sites);
  return new Geometry({
    attributes: {
      aSite: { buffer, format: 'float32x3', instance: true },
      aCorner: { buffer: corner, format: 'float32x2' },
      aUv: { buffer: uv, format: 'float32x2' },
    },
    indexBuffer: index,
    instanceCount: sites.length,
  });
}

function boxUniform({ bounds: b }: Prototype) {
  return new UniformGroup({
    uBox: {
      value: new Float32Array([b.x, b.y, b.width, b.height]),
      type: 'vec4<f32>',
    },
  });
}

export function vegetationMesh(
  prototype: Prototype,
  sites: VegetationInstance[],
) {
  const geometry = releaseAfterUpload(
    vegetationGeometry(prototype, sites),
    'vegetation',
  );
  const shader = Shader.from({
    gl: { vertex, fragment },
    resources: {
      view,
      clearing,
      box: boxUniform(prototype),
      uTexture: prototype.texture.source,
    },
  });
  const mesh = new Mesh({ geometry, shader });
  const state = State.for2d();
  state.depthTest = true;
  state.depthMask = true;
  mesh.state = state;
  return mesh;
}

export function vegetationLayer(
  groups: Map<string, { prototype: Prototype; sites: VegetationInstance[] }>,
) {
  const layer = new Container();
  for (const { prototype, sites } of groups.values())
    layer.addChild(vegetationMesh(prototype, sites));
  return layer;
}
