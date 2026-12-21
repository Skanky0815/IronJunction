import { DEFAULT_ELEVATION } from './modular/assembly';

export const CARD_DEPTH_SHARE = 0.3;
export const CARD_HEIGHT_SHARE = 0.7;
export const CARD_ALPHA = 0.45;
export const MIP_BOOST = 0.25;

export const COVERAGE_GLSL = `
float mipLevel(vec2 uv, vec2 size) {
  vec2 dx = dFdx(uv * size);
  vec2 dy = dFdy(uv * size);
  return max(0.0, 0.5 * log2(max(dot(dx, dx), dot(dy, dy))));
}
float coverage(float a, vec2 uv, vec2 size) {
  return a * (1.0 + mipLevel(uv, size) * ${MIP_BOOST.toFixed(2)});
}
float sharpened(float a, float cut) {
  return clamp((a - cut) / max(fwidth(a), 0.0001) + 0.5, 0.0, 1.0);
}`;

const DEGREE = Math.PI / 180;
export const BAKE_ELEVATIONS = [0, 15, 30, 45].map(
  (below) => DEFAULT_ELEVATION - below * DEGREE,
);

const slantOf = (elevation: number) =>
  Math.max(0, Math.cos(elevation) / Math.sin(elevation));

export function cardHeight(elevation: number, bake: number) {
  return (
    (CARD_DEPTH_SHARE +
      (CARD_HEIGHT_SHARE * slantOf(elevation)) / slantOf(bake)) /
    (Math.sin(elevation) / Math.sin(bake))
  );
}

export const CAB_TREE_GLSL = `
vec4 uprightTree(mat4 camera,vec2 base,vec2 corner){
  vec2 right=normalize(vec2(camera[0][0],camera[1][0]));
  float rise=${Math.tan(BAKE_ELEVATIONS[BAKE_ELEVATIONS.length - 1]).toFixed(6)};
  return camera*vec4(base+right*corner.x,-corner.y*rise,1.);
}`;
export const vegetationHeight = (elevation: number) =>
  cardHeight(elevation, DEFAULT_ELEVATION);

export const LEVEL_BLEND = 2 * DEGREE;
export const LEVEL_DITHER = `fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))))`;

const smooth = (from: number, to: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - from) / (to - from)));
  return t * t * (3 - 2 * t);
};

export function levelShares(elevation: number): [number, number][] {
  const shares = BAKE_ELEVATIONS.map((): [number, number] => [0, 0]);
  const last = BAKE_ELEVATIONS.length - 1;
  if (elevation >= BAKE_ELEVATIONS[0]) shares[0] = [0, 1];
  else if (elevation <= BAKE_ELEVATIONS[last]) shares[last] = [0, 1];
  else {
    const i = BAKE_ELEVATIONS.findIndex((b) => b < elevation) - 1,
      middle = (BAKE_ELEVATIONS[i] + BAKE_ELEVATIONS[i + 1]) / 2,
      upper = smooth(middle - LEVEL_BLEND, middle + LEVEL_BLEND, elevation);
    shares[i] = [0, upper];
    shares[i + 1] = [upper, 1];
  }
  return shares;
}

export function bakeLevel(elevation: number) {
  let best = 0;
  BAKE_ELEVATIONS.forEach((bake, level) => {
    if (
      Math.abs(bake - elevation) < Math.abs(BAKE_ELEVATIONS[best] - elevation)
    )
      best = level;
  });
  return best;
}
