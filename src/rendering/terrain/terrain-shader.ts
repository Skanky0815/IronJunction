export const TERRAIN_LAYERS = 5;

export const TERRAIN_VERTEX = `
in vec2 aPosition;
out vec2 vWorld;
uniform mat3 uProjectionMatrix;
uniform mat3 uWorldTransformMatrix;
uniform mat3 uTransformMatrix;
void main() {
  mat3 mvp = uProjectionMatrix * uWorldTransformMatrix * uTransformMatrix;
  gl_Position = vec4((mvp * vec3(aPosition, 1.0)).xy, 0.0, 1.0);
  vWorld = aPosition;
}`;

export const TERRAIN_RELIEF_VERTEX = `
in vec3 aPosition;
out vec2 vWorld;
uniform mat3 uProjectionMatrix;
uniform mat3 uWorldTransformMatrix;
uniform mat3 uTransformMatrix;
uniform vec4 uView;
uniform mat3 uStageToWorld;
void main() {
  vec2 g = aPosition.xy;
  float z = aPosition.z;
  vec2 p = g - z * uView.z * uView.xy;
  vec2 w = (uStageToWorld * uTransformMatrix * vec3(g, 1.0)).xy;
  float depth = (w.x * uView.x + w.y * uView.y) * uView.z + z;
  mat3 mvp = uProjectionMatrix * uWorldTransformMatrix * uTransformMatrix;
  gl_Position = vec4((mvp * vec3(p, 1.0)).xy, clamp(-depth / 4000.0, -1.0, 1.0), 1.0);
  vWorld = g;
}`;

const materials = Array.from(
  { length: TERRAIN_LAYERS },
  (_, i) => `uniform sampler2D uMat${i};\nuniform vec3 uTint${i};`,
).join('\n');

export const TERRAIN_FRAGMENT = `
in vec2 vWorld;
out vec4 finalColor;
uniform sampler2D uWeights;
uniform vec4 uBounds;
uniform vec4 uExtra;
uniform vec4 uLook;
uniform vec4 uTurn;
uniform vec4 uEdge;
${materials}
float hash(vec2 p) {
  p = fract(p * vec2(0.1031, 0.1030));
  p += dot(p, p.yx + 33.33);
  return fract((p.x + p.y) * p.x);
}
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) {
  float s = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    s += a * noise(p);
    p = mat2(1.6, 1.2, -1.2, 1.6) * p;
    a *= 0.5;
  }
  return s;
}
vec3 layer(sampler2D tex, vec3 tint, vec2 w, float seed, float turn) {
  vec2 r = mix(w * 0.71, mat2(0.8, 0.6, -0.6, 0.8) * w * 0.43, turn) + seed * 7.13;
  float m = smoothstep(0.3, 0.7, noise(w / 23.0 + seed * 3.1));
  vec3 a = texture(tex, w / uLook.x).rgb;
  vec3 b = texture(tex, r / uLook.x).rgb;
  return mix(a, b, m * 0.65) * tint;
}
float lum(vec3 c) {
  return dot(c, vec3(0.3, 0.55, 0.15));
}
float score(float w, vec3 c, float i, float rough) {
  float edge = fbm(vWorld / uLook.y + i * 19.7) + 0.5 * noise(vWorld / (uLook.y * 0.18) + i * 7.3) - 0.75;
  return w < 0.004 ? -10.0 : w + edge * uLook.z * rough + (lum(c) - 0.4) * 0.35 * rough;
}
float fade() {
  vec2 lo = vWorld - uBounds.xy;
  vec2 hi = uBounds.xy + uBounds.zw - vWorld;
  float d = min(min(lo.x, lo.y), min(hi.x, hi.y));
  return uExtra.x > 0.0 ? clamp(d / uExtra.x, 0.0, 1.0) : 1.0;
}
vec3 blend(vec2 uv) {
  vec4 wt = texture(uWeights, uv);
  vec3 c0 = layer(uMat0, uTint0, vWorld, 0.0, 1.0);
  vec3 c1 = layer(uMat1, uTint1, vWorld, 1.0, uTurn.x);
  vec3 c2 = layer(uMat2, uTint2, vWorld, 2.0, uTurn.y);
  vec3 c3 = layer(uMat3, uTint3, vWorld, 3.0, uTurn.z);
  vec3 c4 = layer(uMat4, uTint4, vWorld, 4.0, uTurn.w);
  float e0 = score(max(0.0, 1.0 - wt.r - wt.g - wt.b - wt.a), c0, 0.0, 0.35);
  vec4 e = vec4(score(wt.r, c1, 1.0, uEdge.x), score(wt.g, c2, 2.0, uEdge.y), score(wt.b, c3, 3.0, uEdge.z), score(wt.a, c4, 4.0, uEdge.w));
  float top = max(e0, max(max(e.x, e.y), max(e.z, e.w)));
  float f0 = max(0.0, e0 - top + 0.08);
  vec4 f = max(vec4(0.0), e - top + 0.08);
  return (c0 * f0 + c1 * f.x + c2 * f.y + c3 * f.z + c4 * f.w) / max(f0 + f.x + f.y + f.z + f.w, 0.0001);
}
void main() {
  vec3 color = blend((vWorld - uBounds.xy) / uBounds.zw);
  float macro = fbm(vWorld / 70.0 + 5.0);
  color *= 0.9 + 0.2 * macro;
  color = mix(color, color * vec3(1.08, 1.04, 0.86), smoothstep(0.45, 0.8, fbm(vWorld / 140.0)) * 0.5);
  float a = fade();
  finalColor = vec4(color * uLook.w * a, a);
}`;
