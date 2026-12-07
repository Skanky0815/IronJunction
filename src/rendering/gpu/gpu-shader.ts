import { WORLD_DEPTH_GLSL } from './gpu-depth';
export const SAMPLERS = 8;
const samplers = Array.from(
  { length: SAMPLERS },
  (_, i) => `uniform sampler2D uT${i};`,
).join('\n');
const pick = Array.from(
  { length: SAMPLERS },
  (_, i) => `  if (i < ${i + 1.5}) return texture(uT${i}, uv);`,
).join('\n');

export const MODEL_VERTEX = `
in vec3 aPosition;
in vec3 aNormal;
in vec3 aColor;
in vec2 aUv;
in vec4 aMaterial;
in vec4 aOverlay;
out vec3 vColor;
out vec2 vUv;
out float vTex;
out float vAlpha;
out vec4 vOverlay;
uniform mat3 uProjectionMatrix;
uniform mat3 uWorldTransformMatrix;
uniform mat3 uTransformMatrix;
uniform vec4 uView;
uniform mat3 uStageToWorld;
uniform vec4 uPlace;
uniform vec4 uRoll;
uniform float uLift;
uniform vec4 uSun;
uniform vec4 uDay;
${WORLD_DEPTH_GLSL}
void main() {
  vec3 local = aPosition;
  vec2 axle = local.xz - uRoll.zw;
  local.xz = vec2(axle.x * uRoll.x - axle.y * uRoll.y, axle.x * uRoll.y + axle.y * uRoll.x) + uRoll.zw;
  float z = local.z + uLift;
  float c = cos(uPlace.z);
  float s = sin(uPlace.z);
  vec2 g = vec2(local.x * c - local.y * s, local.x * s + local.y * c);
  vec2 p = g - z * uView.z * uView.xy;
  vec2 w = (uStageToWorld * uTransformMatrix * vec3(g, 1.0)).xy;
  float depth = (w.x * uView.x + w.y * uView.y) * uView.z + z + uPlace.w * aMaterial.w;
  mat3 mvp = uProjectionMatrix * uWorldTransformMatrix * uTransformMatrix;
  gl_Position = vec4((mvp * vec3(p, 1.0)).xy, worldDepth(depth), 1.0);
  vec3 normal = vec3(aNormal.x * uRoll.x - aNormal.z * uRoll.y, aNormal.y, aNormal.x * uRoll.y + aNormal.z * uRoll.x);
  vec3 n = vec3(normal.x * c - normal.y * s, normal.x * s + normal.y * c, normal.z);
  float diffuse = max(0.0, dot(n, uSun.xyz));
  vec3 light = (aMaterial.y + aMaterial.z * mix(uDay.w, diffuse, uSun.w)) * uDay.rgb;
  vColor = aColor * light;
  vOverlay = vec4(aOverlay.rgb * light, aOverlay.a);
  vUv = aUv;
  vTex = floor(aMaterial.x + 0.5);
  vAlpha = fract(aMaterial.x + 0.5) * 2.0;
}`;

export const MODEL_FRAGMENT = `
in vec3 vColor;
in vec2 vUv;
in float vTex;
in float vAlpha;
in vec4 vOverlay;
out vec4 finalColor;
${samplers}
vec4 sampleMaterial(float i, vec2 uv) {
  if (i < 0.5) return vec4(1.0);
${pick}
  return vec4(1.0);
}
void main() {
  vec4 t = sampleMaterial(vTex, vUv);
  vec3 color = mix(vColor * t.rgb, vOverlay.rgb, vOverlay.a);
  finalColor = vec4(color * vAlpha, vAlpha);
}`;
