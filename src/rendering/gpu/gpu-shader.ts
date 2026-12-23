import { WORLD_DEPTH_GLSL } from './gpu-depth';
export const SAMPLERS = 8;
export const CUTOUT_MATERIALS = ['foliage'];
export const FOLIAGE_SHADE_LIFT = '0.6';
export const CUTOUT_SAMPLE = `float cut = step(${SAMPLERS}.5, vTex);
  vec4 t = sampleMaterial(vTex - cut * ${SAMPLERS}.0, vUv);
  if (cut > 0.5 && t.a < 0.5) discard;`;
export const MATERIAL_SAMPLERS = Array.from(
  { length: SAMPLERS },
  (_, i) => `uniform sampler2D uT${i};`,
).join('\n');
const pick = Array.from(
  { length: SAMPLERS },
  (_, i) => `  if (i < ${i + 1.5}) return texture(uT${i}, uv);`,
).join('\n');
export const SAMPLE_MATERIAL = `vec4 sampleMaterial(float i, vec2 uv) {
  if (i < 0.5) return vec4(1.0);
${pick}
  return vec4(1.0);
}`;

export const GLOW_VERTEX = `
  vec3 cell = floor((aGlow.xyz + vec3(uPlace.xy, 0.0)) * 4.0);
  float pick = fract(sin(dot(cell, vec3(12.9898, 78.233, 45.164))) * 43758.5453);
  float shade = fract(sin(dot(cell, vec3(39.3468, 11.135, 83.155))) * 24634.6345);
  float pane = step(0.5, aGlow.w) - step(1.5, aGlow.w);
  float lamp = step(1.5, aGlow.w) - step(2.5, aGlow.w);
  float lit = step(2.5, aGlow.w) - step(3.5, aGlow.w);
  float shed = step(3.5, aGlow.w);
  float lantern = lit + shed;
  vGlow = (pane * step(pick, uNight.x) * (0.7 + 0.3 * shade) + lamp + lit + shed * uNight.z) * uNight.y;
  vec3 warm = mix(vec3(1.0, 0.76, 0.42), vec3(1.0, 0.88, 0.6), lantern);
  vec3 own = aColor / max(max(aColor.r, aColor.g), max(aColor.b, 0.01));
  vGlowColor = mix(warm, mix(own, vec3(1.0), 0.25), lamp);
  vAlpha = max(vAlpha, 0.9 * vGlow);`;

export const POSE_COLUMNS = 32;
export const POSE_GLSL = `
uniform highp sampler2D uPose;
mat4 poseMatrix(float bone) {
  int b = int(bone + 0.5);
  ivec2 at = ivec2((b % ${POSE_COLUMNS}) * 3, b / ${POSE_COLUMNS});
  return transpose(mat4(texelFetch(uPose, at, 0), texelFetch(uPose, at + ivec2(1, 0), 0), texelFetch(uPose, at + ivec2(2, 0), 0), vec4(0.0, 0.0, 0.0, 1.0)));
}`;
const POSE_HEAD = `
in float aBone;${POSE_GLSL}`;
const VERTEX_HEAD = `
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
out vec4 vOverlay;`;
export const PLACED_GLSL = `
uniform mat3 uProjectionMatrix;
uniform mat3 uWorldTransformMatrix;
uniform mat3 uTransformMatrix;
uniform vec4 uView;
uniform mat3 uStageToWorld;
uniform vec4 uPlace;
uniform vec4 uRoll;
uniform float uLift;
uniform float uPitch;
vec2 pitchXZ(vec2 p){
 float c=cos(uPitch), s=sin(uPitch);
 return vec2(c*p.x-s*p.y,s*p.x+c*p.y);
}
uniform vec4 uSun;
uniform vec4 uDay;
${WORLD_DEPTH_GLSL}
vec3 placed(vec3 local) {
  vec2 axle = local.xz - uRoll.zw;
  local.xz = vec2(axle.x * uRoll.x - axle.y * uRoll.y, axle.x * uRoll.y + axle.y * uRoll.x) + uRoll.zw;
  local.xz=pitchXZ(local.xz);
  float c = cos(uPlace.z);
  float s = sin(uPlace.z);
  return vec3(local.x * c - local.y * s, local.x * s + local.y * c, local.z + uLift);
}`;
const GLOW_HEAD = `
in vec4 aGlow;
out float vGlow;
out vec3 vGlowColor;
uniform vec4 uNight;`;
const POSED = `
  mat4 pose = poseMatrix(aBone);
  vec3 restPoint = (pose * vec4(aPosition, 1.0)).xyz;
  vec3 restNormal = normalize(mat3(pose) * aNormal);`;
const UNPOSED = `
  vec3 restPoint = aPosition;
  vec3 restNormal = aNormal;`;
export const PROJECT_MAIN = `
  vec3 placedPoint = placed(restPoint);
  vec2 g = placedPoint.xy;
  float z = placedPoint.z;
  float c = cos(uPlace.z);
  float s = sin(uPlace.z);
  vec2 p = g - z * uView.z * uView.xy;
  vec2 w = (uStageToWorld * uTransformMatrix * vec3(g, 1.0)).xy;
  float depth = (w.x * uView.x + w.y * uView.y) * uView.z + z + uPlace.w * aMaterial.w;
  mat3 mvp = uProjectionMatrix * uWorldTransformMatrix * uTransformMatrix;
  gl_Position = vec4((mvp * vec3(p, 1.0)).xy, worldDepth(depth), 1.0);
  vec3 normal = vec3(restNormal.x * uRoll.x - restNormal.z * uRoll.y, restNormal.y, restNormal.x * uRoll.y + restNormal.z * uRoll.x);
  normal.xz=pitchXZ(normal.xz);
  vec3 n = vec3(normal.x * c - normal.y * s, normal.x * s + normal.y * c, normal.z);
  float diffuse = max(0.0, dot(n, uSun.xyz));
  vec3 light = (aMaterial.y + aMaterial.z * mix(uDay.w, diffuse, uSun.w)) * uDay.rgb;`;
const STYLE_MAIN = `
  vColor = aColor * light;
  vOverlay = vec4(aOverlay.rgb * light, aOverlay.a);
  vUv = aUv;
  vTex = floor(aMaterial.x + 0.5);
  vAlpha = fract(aMaterial.x + 0.5) * 2.0;`;

export const ES300 = '#version 300 es\n';
export const modelVertex = (glow: boolean, posed = false) =>
  `${posed ? ES300 : ''}${glow ? GLOW_HEAD : ''}${posed ? POSE_HEAD : ''}${VERTEX_HEAD}${PLACED_GLSL}
void main() {${posed ? POSED : UNPOSED}${PROJECT_MAIN}${STYLE_MAIN}${glow ? GLOW_VERTEX : ''}
}`;

export const modelFragment = (
  glow: boolean,
  posed = false,
) => `${posed ? ES300 : ''}
in vec3 vColor;
in vec2 vUv;
in float vTex;
in float vAlpha;
in vec4 vOverlay;
${glow ? 'in float vGlow;\nin vec3 vGlowColor;' : ''}
out vec4 finalColor;
${MATERIAL_SAMPLERS}
${SAMPLE_MATERIAL}
void main() {
  ${CUTOUT_SAMPLE}
  vec3 color = mix(vColor * t.rgb, vOverlay.rgb, vOverlay.a);${glow ? '\n  color = mix(color, vGlowColor, vGlow);' : ''}
  finalColor = vec4(color * vAlpha, vAlpha);
}`;

export const MODEL_VERTEX = modelVertex(false);
export const MODEL_FRAGMENT = modelFragment(false);
