import { WORLD_DEPTH_GLSL } from '../gpu/gpu-depth';
import { TERRAIN_GLSL } from './terrain-glsl';
import { HAZE_GLSL } from '../lights/light-shader';

export const TERRAIN_LAYERS = 5;

const terrainUniforms = `out vec2 vWorld;
out float vLight;
out float vFar;
uniform mat4 uCabProjection;
uniform bool uDriving;
uniform mat3 uProjectionMatrix;
uniform mat3 uWorldTransformMatrix;
uniform mat3 uTransformMatrix;
`;
export const TERRAIN_VERTEX = `
in vec2 aPosition;
${terrainUniforms}
void main() {
  mat3 mvp = uProjectionMatrix * uWorldTransformMatrix * uTransformMatrix;
  gl_Position = vec4((mvp * vec3(aPosition, 1.0)).xy, 0.0, 1.0);
  if (uDriving) {
    gl_Position=uCabProjection*vec4(aPosition,0.,1.);
    vWorld=aPosition;
    vLight = 1.0;
    vFar=gl_Position.w/850.;
    return;
  }
  vWorld = aPosition;
  vLight = 1.0;
  vFar = gl_Position.y * 0.5 + 0.5;
}`;

const slopeLight = (lit: boolean) =>
  lit
    ? `
  vec3 normal = normalize(vec3(-aSlope, 1.0));
  float direct = max(0.0, dot(normal, uSun.xyz));
  vLight = 1.0 + uSun.w * clamp(0.85 * (direct - max(0.0, uSun.z)), -0.32, 0.32);
  `
    : 'vLight = 1.0;';
export const reliefVertex = (lit: boolean) => `
${lit ? 'in vec2 aSlope; uniform vec4 uSun;' : ''}
in vec3 aPosition;
${terrainUniforms}
uniform vec4 uView;
uniform mat3 uStageToWorld;
${WORLD_DEPTH_GLSL}
void main() {
  vec2 g = aPosition.xy;
  float z = aPosition.z;
  vec2 p = g - z * uView.z * uView.xy;
  vec2 w = (uStageToWorld * uTransformMatrix * vec3(g, 1.0)).xy;
  float depth = (w.x * uView.x + w.y * uView.y) * uView.z + z;
  mat3 mvp = uProjectionMatrix * uWorldTransformMatrix * uTransformMatrix;
  gl_Position = vec4((mvp * vec3(p, 1.0)).xy, worldDepth(depth), 1.0);
  if (uDriving) {
    gl_Position=uCabProjection*vec4(aPosition,1.);
    vWorld=g;
    vLight = 1.0;
    vFar=gl_Position.w/850.;
    return;
  }
  vWorld = g;
  ${slopeLight(lit)}
  vFar = gl_Position.y * 0.5 + 0.5;
}`;

export const TERRAIN_RELIEF_VERTEX = reliefVertex(false);

const materials = Array.from(
  { length: TERRAIN_LAYERS },
  (_, i) => `uniform sampler2D uMat${i};\nuniform vec3 uTint${i};`,
).join('\n');

export const TERRAIN_FRAGMENT = `
in vec2 vWorld;
in float vLight;
in float vFar;
out vec4 finalColor;
uniform sampler2D uWeights;
uniform vec4 uBounds;
uniform vec4 uExtra;
uniform vec4 uLook;
uniform vec4 uTurn;
uniform vec4 uEdge;
uniform vec4 uDay;
${materials}
${TERRAIN_GLSL}
${HAZE_GLSL}
float lum(vec3 c) {
  return dot(c, vec3(0.3, 0.55, 0.15));
}
const float MIN_WEIGHT = 0.004;
float score(float w, vec3 c, float i, float rough, bool mixed) {
  if (w < MIN_WEIGHT) return -10.0;
  if (!mixed) return 1.0;
  float edge = fbm(vWorld / uLook.y + i * 19.7) + 0.5 * noise(vWorld / (uLook.y * 0.18) + i * 7.3) - 0.75;
  return w + edge * uLook.z * rough + (lum(c) - 0.4) * 0.35 * rough;
}
float fade() {
  vec2 lo = vWorld - uBounds.xy;
  vec2 hi = uBounds.xy + uBounds.zw - vWorld;
  float d = min(min(lo.x, lo.y), min(hi.x, hi.y));
  return uExtra.x > 0.0 ? clamp(d / uExtra.x, 0.0, 1.0) : 1.0;
}
vec3 blend(vec2 uv) {
  vec4 wt = texture(uWeights, uv);
  float base = max(0.0, 1.0 - wt.r - wt.g - wt.b - wt.a);
  vec4 activeWeights = step(vec4(MIN_WEIGHT), wt);
  bool mixed = step(MIN_WEIGHT, base) + dot(activeWeights, vec4(1.0)) > 1.0;
  vec3 c0 = weightedLayer(uMat0, uTint0, vWorld, 0.0, 1.0, step(MIN_WEIGHT, base));
  vec3 c1 = weightedLayer(uMat1, uTint1, vWorld, 1.0, uTurn.x, activeWeights.x);
  vec3 c2 = weightedLayer(uMat2, uTint2, vWorld, 2.0, uTurn.y, activeWeights.y);
  vec3 c3 = weightedLayer(uMat3, uTint3, vWorld, 3.0, uTurn.z, activeWeights.z);
  vec3 c4 = weightedLayer(uMat4, uTint4, vWorld, 4.0, uTurn.w, activeWeights.w);
  float e0 = score(base, c0, 0.0, 0.35, mixed);
  vec4 e = vec4(score(wt.r, c1, 1.0, uEdge.x, mixed), score(wt.g, c2, 2.0, uEdge.y, mixed), score(wt.b, c3, 3.0, uEdge.z, mixed), score(wt.a, c4, 4.0, uEdge.w, mixed));
  float top = max(e0, max(max(e.x, e.y), max(e.z, e.w)));
  float f0 = max(0.0, e0 - top + 0.08);
  vec4 f = max(vec4(0.0), e - top + 0.08);
  return (c0 * f0 + c1 * f.x + c2 * f.y + c3 * f.z + c4 * f.w) / max(f0 + f.x + f.y + f.z + f.w, 0.0001);
}
void main() {
  vec3 color = blend((vWorld - uBounds.xy) / uBounds.zw);
  color = hazed(finish(color, vWorld) * vLight * uDay.rgb, vFar);
  float a = fade();
  finalColor = vec4(color * a, a);
}`;
