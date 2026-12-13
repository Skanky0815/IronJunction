export const TERRAIN_GLSL = `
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
vec3 weightedLayer(sampler2D tex, vec3 tint, vec2 w, float seed, float turn, float enabled) {
  vec2 r = mix(w * 0.71, mat2(0.8, 0.6, -0.6, 0.8) * w * 0.43, turn) + seed * 7.13;
  vec3 a = texture(tex, w / uLook.x).rgb;
  vec3 b = texture(tex, r / uLook.x).rgb;
  if (enabled < 0.5) return vec3(0.0);
  float m = smoothstep(0.3, 0.7, noise(w / 23.0 + seed * 3.1));
  return mix(a, b, m * 0.65) * tint;
}
vec3 layer(sampler2D tex, vec3 tint, vec2 w, float seed, float turn) {
  return weightedLayer(tex, tint, w, seed, turn, 1.0);
}
vec3 finish(vec3 color, vec2 w) {
  float macro = fbm(w / 70.0 + 5.0);
  color *= 0.9 + 0.2 * macro;
  color = mix(color, color * vec3(1.08, 1.04, 0.86), smoothstep(0.45, 0.8, fbm(w / 140.0)) * 0.5);
  return color * uLook.w;
}
`;
