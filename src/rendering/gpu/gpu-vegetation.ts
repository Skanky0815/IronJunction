import { cabSites } from './cab-vegetation';
import { WORLD_DEPTH_GLSL } from './gpu-depth';
import { addLevelMesh, cardLevels } from './card-levels';
import { clearingMaskSource } from '../clearing-mask';
import { ES300 } from './gpu-shader';
import {
  Buffer,
  Container,
  Geometry,
  Mesh,
  Shader,
  State,
  UniformGroup,
} from '../scene';
import type { Rectangle, Texture } from '../scene';
import { view } from './gpu-model';
import { HAZE_GLSL } from '../lights/light-shader';
import { releaseAfterUpload } from './gpu-release';
import {
  CAB_TREE_GLSL,
  CARD_ALPHA,
  COVERAGE_GLSL,
  LEVEL_DITHER,
} from '../vegetation-orientation';
import { CLEARING_GRAIN, clearing, clearingGlsl } from '../vegetation-clearing';

const vertex = `${ES300}
uniform mat4 uCabProjection;
uniform bool uDriving;
${CAB_TREE_GLSL}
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
uniform vec4 uModelled;
uniform vec4 uCard;
${WORLD_DEPTH_GLSL}
${clearingGlsl('(mvp * vec3(P, 1.0)).xy', 'mat3 mvp')}
void main() {
  vec2 aBase = aSite.xy;
  float scale = abs(aSite.z);
  if (uCard.z <= uCard.y || (aSite.z < 0.0 && distance(aBase, uModelled.xy) < uModelled.z)) {
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    return;
  }
  if (uDriving) {
    gl_Position=uprightTree(uCabProjection,aBase,aCorner*scale);
    vUv=aUv;
    vFade=0.;
    vFar=gl_Position.w/850.;
    return;
  }
  vec4 cardView = vec4(uView.xyz, uCard.x);
  vec2 c = aCorner * scale * vec2(1.0, uCard.x);
  vec2 offset = vec2(c.x * uView.y + c.y * uView.x, -c.x * uView.x + c.y * uView.y);
  float depth = (aBase.x * uView.x + aBase.y * uView.y) * uView.z;
  mat3 mvp = uProjectionMatrix * uWorldTransformMatrix * uTransformMatrix;
  gl_Position = vec4((mvp * vec3(aBase + offset, 1.0)).xy, worldDepth(depth), 1.0);
  vUv = aUv;
  vFade = clearingFade(aBase, scale, cardView, mvp);
  vFar = (mvp * vec3(aBase, 1.0)).y * 0.5 + 0.5;
}`;
const fragment = `${ES300}
in vec2 vUv;
in float vFade;
in float vFar;
uniform highp vec4 uCard;
out vec4 finalColor;
uniform sampler2D uTexture;
uniform vec4 uDay;
${HAZE_GLSL}
${COVERAGE_GLSL}
void main() {
  vec4 color = texture(uTexture, vUv);
  float a = sharpened(coverage(color.a, vUv, vec2(textureSize(uTexture, 0))), ${CARD_ALPHA});
  if (a < 0.02) discard;
  float level = ${LEVEL_DITHER};
  if (level < uCard.y || level >= uCard.z) discard;
  ${CLEARING_GRAIN}
  vec3 straight = color.rgb / max(color.a, 0.001);
  finalColor = vec4(hazed(straight * uDay.rgb, vFar) * a, a);
}`;

export type VegetationInstance = {
  x: number;
  y: number;
  scale: number;
  modelled?: boolean;
};

export const modelledCards = new UniformGroup({
  uModelled: { value: new Float32Array([0, 0, 0, 0]), type: 'vec4<f32>' },
});

export function hideModelledCards(x: number, y: number, radius: number) {
  const value = modelledCards.uniforms.uModelled as Float32Array;
  if (value[0] === x && value[1] === y && value[2] === radius) return false;
  value.set([x, y, radius, 0]);
  modelledCards.update();
  return true;
}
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
  sites.forEach((site, i) =>
    data.set([site.x, site.y, site.modelled ? -site.scale : site.scale], i * 3),
  );
  return data;
}

function vegetationGeometry(
  prototype: Prototype,
  buffer: Buffer,
  count: number,
) {
  const { corner, uv, index } = corners(prototype);
  return new Geometry({
    attributes: {
      aSite: { buffer, format: 'float32x3', instance: true },
      aCorner: { buffer: corner, format: 'float32x2' },
      aUv: { buffer: uv, format: 'float32x2' },
    },
    indexBuffer: index,
    instanceCount: count,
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

function vegetationShader(prototype: Prototype, level: number) {
  return Shader.from({
    gl: { vertex, fragment },
    resources: {
      view,
      clearing,
      modelledCards,
      uClearMask: clearingMaskSource,
      card: cardLevels[level],
      box: boxUniform(prototype),
      uTexture: prototype.texture.source,
    },
  });
}
export function vegetationMesh(
  prototype: Prototype,
  sites: Buffer,
  count: number,
  level = 0,
) {
  const geometry = releaseAfterUpload(
    vegetationGeometry(prototype, sites, count),
    'vegetation',
  );
  if (count > 64) cabSites.set(geometry, sites.data as Float32Array);
  const shader = vegetationShader(prototype, level);
  const mesh = new Mesh({ geometry, shader });
  mesh.once('destroyed', () => shader.destroy());
  mesh.landscape = true;
  mesh.state = State.for2d();
  mesh.state.depthTest = true;
  mesh.state.depthMask = true;
  return mesh;
}

const tracked = <T extends Container>(mesh: T, level: number) => {
  addLevelMesh(mesh, level);
  return mesh;
};

export type CardGroup = {
  prototypes: Prototype[];
  sites: VegetationInstance[];
};

export function vegetationLayer(groups: Map<string, CardGroup>) {
  const layer = new Container();
  for (const { prototypes, sites } of groups.values()) {
    const data = siteBuffer(sites);
    prototypes.forEach((prototype, level) =>
      layer.addChild(
        tracked(
          vegetationMesh(prototype, new Buffer(data), sites.length, level),
          level,
        ),
      ),
    );
  }
  return layer;
}
