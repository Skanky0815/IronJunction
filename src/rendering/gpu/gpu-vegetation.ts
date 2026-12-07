import { WORLD_DEPTH_GLSL } from './gpu-depth';
import { Container, Geometry, Mesh, Shader, State } from 'pixi.js';
import type { Rectangle, Texture } from 'pixi.js';
import { view } from './gpu-model';
import { releaseAfterUpload } from './gpu-release';

const vertex = `
in vec2 aBase;
in vec2 aCorner;
in vec2 aUv;
out vec2 vUv;
uniform mat3 uProjectionMatrix;
uniform mat3 uWorldTransformMatrix;
uniform mat3 uTransformMatrix;
uniform vec4 uView;
uniform mat3 uStageToWorld;
${WORLD_DEPTH_GLSL}
void main() {
  vec2 c = vec2(aCorner.x, aCorner.y * uView.w);
  vec2 offset = vec2(c.x * uView.y + c.y * uView.x, -c.x * uView.x + c.y * uView.y);
  float depth = (aBase.x * uView.x + aBase.y * uView.y) * uView.z;
  mat3 mvp = uProjectionMatrix * uWorldTransformMatrix * uTransformMatrix;
  gl_Position = vec4((mvp * vec3(aBase + offset, 1.0)).xy, worldDepth(depth), 1.0);
  vUv = aUv;
}`;
const fragment = `
in vec2 vUv;
out vec4 finalColor;
uniform sampler2D uTexture;
uniform vec4 uDay;
void main() {
  vec4 color = texture(uTexture, vUv);
  if (color.a < 0.45) discard;
  finalColor = vec4(color.rgb * uDay.rgb, color.a);
}`;

export type VegetationInstance = { x: number; y: number; scale: number };
type Prototype = { texture: Texture; bounds: Rectangle };

function buffers(sites: VegetationInstance[], { bounds: b }: Prototype) {
  const base: number[] = [],
    corner: number[] = [],
    uv: number[] = [],
    index: number[] = [];
  const corners = [
    [b.x, b.y, 0, 0],
    [b.x + b.width, b.y, 1, 0],
    [b.x + b.width, b.y + b.height, 1, 1],
    [b.x, b.y + b.height, 0, 1],
  ];
  sites.forEach((site, i) => {
    for (const [x, y, u, v] of corners) {
      base.push(site.x, site.y);
      corner.push(x * site.scale, y * site.scale);
      uv.push(u, v);
    }
    index.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3);
  });
  return { base, corner, uv, index };
}

export function vegetationMesh(
  prototype: Prototype,
  sites: VegetationInstance[],
) {
  const b = buffers(sites, prototype);
  const geometry = releaseAfterUpload(
    new Geometry({
      attributes: {
        aBase: { buffer: new Float32Array(b.base), format: 'float32x2' },
        aCorner: { buffer: new Float32Array(b.corner), format: 'float32x2' },
        aUv: { buffer: new Float32Array(b.uv), format: 'float32x2' },
      },
      indexBuffer: new Uint32Array(b.index),
    }),
    'vegetation',
  );
  const shader = Shader.from({
    gl: { vertex, fragment },
    resources: { view, uTexture: prototype.texture.source },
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
