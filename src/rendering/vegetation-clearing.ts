import { UniformGroup } from 'pixi.js';
import { MAX_SCALE } from './camera-bounds';
import { maskCovers } from './clearing-mask';

const MASK_SAMPLES = 8;

export type ClearingTarget = {
  left: number;
  top: number;
  right: number;
  bottom: number;
  strength: number;
};
export type ClearingBox = {
  x: number;
  y: number;
  width: number;
  height: number;
};
export type ClearingTree = { x: number; y: number; scale: number };
export type ClearingAxes = { sin: number; cos: number; height: number };
type Screen = { width: number; height: number };
type Project = (p: { x: number; y: number }) => { x: number; y: number };
export type ClearingView = {
  axes: ClearingAxes;
  project: Project;
  screen: Screen;
};

export const CLEARING_NEAR = { from: 13.5, to: 29.5 };
export const CLEARING_AREA = {
  side: 0.39,
  above: 0.26,
  below: 0.28,
  margin: 0.03,
};

export const clearing = new UniformGroup({
  uClearRect: { value: new Float32Array([0, 0, 0, 0]), type: 'vec4<f32>' },
  uClearMix: { value: new Float32Array([0, 0, 0, 0]), type: 'vec4<f32>' },
});

export const CLEARING_GRAIN = `if (vFade > fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))))) discard;`;

const CLEARING_HIT = `uniform sampler2D uClearMask;
float clearingHit(vec2 low, vec2 high) {
  vec2 a = max(low, uClearRect.xy);
  vec2 b = min(high, uClearRect.zw);
  if (a.x > b.x || a.y > b.y) return 0.0;
  float hit = 0.0;
  for (int i = 0; i < ${MASK_SAMPLES}; i++)
    for (int j = 0; j < ${MASK_SAMPLES}; j++) {
      vec2 ndc = mix(a, b, (vec2(float(i), float(j)) + 0.5) / ${MASK_SAMPLES}.0);
      hit = max(hit, textureLod(uClearMask, vec2(ndc.x * 0.5 + 0.5, 0.5 - ndc.y * 0.5), 0.0).r);
    }
  return hit;
}`;

export function clearingGlsl(project: string, space: string) {
  return `
uniform vec4 uClearRect;
uniform vec4 uClearMix;
uniform vec4 uBox;
${CLEARING_HIT}
vec2 clearingCorner(vec2 base, vec2 corner, float scale, vec4 view, ${space}) {
  vec2 c = corner * scale * vec2(1.0, view.w);
  vec2 P = base + vec2(c.x * view.y + c.y * view.x, -c.x * view.x + c.y * view.y);
  return ${project};
}
float clearingFade(vec2 base, float scale, vec4 view, ${space}) {
  if (uClearMix.x <= 0.0) return 0.0;
  vec2 a = clearingCorner(base, uBox.xy, scale, view, ${space.split(' ')[1]});
  vec2 b = clearingCorner(base, uBox.xy + vec2(uBox.z, 0.0), scale, view, ${space.split(' ')[1]});
  vec2 c = clearingCorner(base, uBox.xy + uBox.zw, scale, view, ${space.split(' ')[1]});
  vec2 d = clearingCorner(base, uBox.xy + vec2(0.0, uBox.w), scale, view, ${space.split(' ')[1]});
  vec2 low = min(min(a, b), min(c, d));
  vec2 high = max(max(a, b), max(c, d));
  return uClearMix.x * clearingHit(low, high);
}`;
}

const smooth = (from: number, to: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - from) / (to - from)));
  return t * t * (3 - 2 * t);
};

function corners(tree: ClearingTree, box: ClearingBox, axes: ClearingAxes) {
  const local = [
    [box.x, box.y],
    [box.x + box.width, box.y],
    [box.x + box.width, box.y + box.height],
    [box.x, box.y + box.height],
  ];
  return local.map(([u, v]) => {
    const cx = u * tree.scale,
      cy = v * tree.scale * axes.height;
    return {
      x: tree.x + cx * axes.cos + cy * axes.sin,
      y: tree.y - cx * axes.sin + cy * axes.cos,
    };
  });
}

export function clearingFade(
  tree: ClearingTree,
  box: ClearingBox,
  target: ClearingTarget,
  view: ClearingView,
) {
  if (target.strength <= 0) return 0;
  const points = corners(tree, box, view.axes).map(view.project),
    xs = points.map((p) => p.x),
    ys = points.map((p) => p.y);
  const low = {
      x: Math.max(target.left, Math.min(...xs)),
      y: Math.max(target.top, Math.min(...ys)),
    },
    high = {
      x: Math.min(target.right, Math.max(...xs)),
      y: Math.min(target.bottom, Math.max(...ys)),
    };
  if (low.x > high.x || low.y > high.y) return 0;
  return maskCovers(low, high, view.screen) ? target.strength : 0;
}

export function clearingTarget(
  centre: { x: number; y: number },
  scale: number,
  screen: Screen,
): ClearingTarget {
  const grow = smooth(CLEARING_NEAR.to, MAX_SCALE, scale),
    lerp = (a: number, b: number) => a + (b - a) * grow;
  const { side, above, below } = CLEARING_AREA,
    half = side * screen.width;
  return {
    left: lerp(centre.x - half, 0),
    right: lerp(centre.x + half, screen.width),
    top: lerp(centre.y - above * screen.height, 0),
    bottom: lerp(centre.y + below * screen.height, screen.height),
    strength: smooth(CLEARING_NEAR.from, CLEARING_NEAR.to, scale),
  };
}

function uploadClearing(target: ClearingTarget, screen: Screen) {
  const ndcX = (x: number) => (2 * x) / screen.width - 1,
    ndcY = (y: number) => 1 - (2 * y) / screen.height;
  const span = Math.min(screen.width, screen.height),
    margin =
      (2 * CLEARING_AREA.margin * span) / Math.max(screen.width, screen.height);
  (clearing.uniforms.uClearRect as Float32Array).set([
    ndcX(target.left),
    ndcY(target.bottom),
    ndcX(target.right),
    ndcY(target.top),
  ]);
  (clearing.uniforms.uClearMix as Float32Array).set([
    target.strength,
    margin,
    0,
    0,
  ]);
  clearing.update();
}

let clearingKey = '';
export function setVegetationClearing(target: ClearingTarget, screen: Screen) {
  const key = [target.left, target.top, target.right, target.bottom]
    .map((v) => v.toFixed(1))
    .concat(
      target.strength.toFixed(3),
      String(CLEARING_AREA.margin),
      `${screen.width}x${screen.height}`,
    )
    .join('/');
  if (key === clearingKey) return false;
  clearingKey = key;
  uploadClearing(target, screen);
  return true;
}
