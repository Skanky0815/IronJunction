import { LAMP_UNIFORMS } from '../lights/light-shader';

export const STEAM_TONES = {
  steam: [0.97, 0.97, 0.98],
  smoke: [0.2, 0.19, 0.185],
};
export const STEAM_LIGHT = [0.6, 0.4];
export const STEAM_LAMP = { steam: 0.75, smoke: 0.16, above: 4 };

const vec3 = (v: number[]) => `vec3(${v.map((c) => c.toFixed(3)).join(', ')})`;

export const STEAM_MOTION = `
vec3 steamPoint(vec4 spot, vec4 push, vec4 mood, vec3 wind, float t, float u) {
  float glide = (1.0 - exp(-mood.z * t)) / mood.z;
  vec3 p = spot.xyz + push.xyz * glide + wind * (t - glide);
  p.z += mood.y * t * (1.0 - 0.4 * u);
  float turn = mood.x * 6.2832;
  p.xy += mood.w * sqrt(t) * vec2(sin(turn * 7.0 + t * 0.9), cos(turn * 5.0 + t * 0.7));
  return p;
}
float steamRadius(vec4 look, float u) {
  return mix(look.x, look.y, 1.0 - exp(-3.2 * u));
}
float steamFade(float u) {
  return smoothstep(0.0, 0.07, u) * pow(1.0 - u, 1.3);
}`;

export const STEAM_VERTEX = `
attribute vec4 aSpot;
attribute vec4 aPush;
attribute vec4 aLook;
attribute vec4 aMood;
uniform float uTime;
uniform vec3 uWind;
uniform vec2 uPixel;
uniform float uDepth;
varying vec2 vUv;
varying vec4 vLook;
varying float vAge;
varying vec3 vLamp;
${LAMP_UNIFORMS}
${STEAM_MOTION}
vec3 steamLamp(vec3 p) {
  if (uLightArea.w < 0.002) return vec3(0.0);
  vec2 at = (p.xy - uLightArea.xy) * uLightArea.z;
  vec4 tone = texture2D(uLightTone, at);
  if (tone.a < 0.0005) return vec3(0.0);
  float over = p.z - texture2D(uLightAim, at).z / tone.a;
  return tone.rgb * uLightArea.w * (1.0 - smoothstep(0.0, ${STEAM_LAMP.above.toFixed(1)}, over));
}
void main() {
  float t = uTime - aSpot.w;
  float u = t / aPush.w;
  vUv = position.xy;
  vAge = t;
  vLamp = vec3(0.0);
  if (t < 0.0 || u >= 1.0) {
    vLook = vec4(0.0);
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    return;
  }
  float radius = steamRadius(aLook, u);
  vec3 p = steamPoint(aSpot, aPush, aMood, uWind, t, u);
  p.z = max(p.z, radius * 0.6);
  vLamp = steamLamp(p);
  gl_Position = projectionMatrix * vec4(p, 1.0);
  gl_Position.xy += position.xy * radius * uPixel;
  vLook = vec4(aLook.z, aLook.w * steamFade(u), aMood.x, radius * uDepth);
}`;

export const STEAM_SHADE = `
float steamHash(vec2 p) {
  p = fract(p * vec2(0.1031, 0.1030));
  p += dot(p, p.yx + 33.33);
  return fract((p.x + p.y) * p.x);
}
float steamNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 s = f * f * (3.0 - 2.0 * f);
  return mix(mix(steamHash(i), steamHash(i + vec2(1.0, 0.0)), s.x),
             mix(steamHash(i + vec2(0.0, 1.0)), steamHash(i + vec2(1.0, 1.0)), s.x), s.y);
}
vec4 steamColor(vec2 uv, vec4 look, float age, vec3 toSun, vec4 sun, vec4 day, out float bulge) {
  float body = 1.0 - dot(uv, uv);
  vec2 q = uv * 1.6 + look.z * 37.0 + vec2(0.0, age * 0.12);
  float lumps = steamNoise(q) * 0.65 + steamNoise(q * 2.3 + 11.0) * 0.35;
  float alpha = look.y * smoothstep(0.0, 0.9, body * body * (0.45 + 1.1 * lumps));
  bulge = sqrt(max(body, 0.0));
  float diffuse = 0.5 + 0.5 * dot(vec3(uv, bulge), toSun);
  float lit = ${STEAM_LIGHT[0].toFixed(2)} + ${STEAM_LIGHT[1].toFixed(2)} * mix(day.w, diffuse, sun.w);
  vec3 tone = mix(${vec3(STEAM_TONES.steam)}, ${vec3(STEAM_TONES.smoke)}, look.x) * (0.9 + 0.2 * lumps);
  return vec4(tone * lit * day.rgb * alpha, alpha);
}`;

export const STEAM_FRAGMENT = `
uniform vec4 uSun;
uniform vec4 uDay;
uniform vec3 uToSun;
varying vec2 vUv;
varying vec4 vLook;
varying float vAge;
varying vec3 vLamp;
${STEAM_SHADE}
void main() {
  if (dot(vUv, vUv) >= 1.0) discard;
  float bulge;
  vec4 color = steamColor(vUv, vLook, vAge, uToSun, uSun, uDay, bulge);
  if (color.a < 0.004) discard;
  color.rgb += vLamp * color.a * mix(${STEAM_LAMP.steam.toFixed(2)}, ${STEAM_LAMP.smoke.toFixed(2)}, vLook.x);
  gl_FragColor = color;
  gl_FragDepth = gl_FragCoord.z - bulge * vLook.w;
}`;
