import { SAMPLERS } from '../gpu/gpu-shader';
import { DEPTH_RANGE } from './three-projection';

export const SHADOW_SHADE = 0.32;
export const FACING_FADE = 0.12;

const samplers = Array.from(
  { length: SAMPLERS },
  (_, i) => `uniform sampler2D uT${i};`,
).join('\n');
const pick = Array.from(
  { length: SAMPLERS },
  (_, i) => `  if (i < ${i + 1.5}) return texture2D(uT${i}, at);`,
).join('\n');

const GLOW_HEAD = `
#ifdef MODEL_GLOW
attribute vec4 aGlow;
uniform vec4 uNight;
uniform vec4 uPlace;
varying float vGlow;
varying vec3 vGlowColor;
#endif`;

const GLOW_MAIN = `
#ifdef MODEL_GLOW
  vec3 cell = floor((aGlow.xyz + vec3(uPlace.xy, 0.0)) * 4.0);
  float pick = fract(sin(dot(cell, vec3(12.9898, 78.233, 45.164))) * 43758.5453);
  float tone = fract(sin(dot(cell, vec3(39.3468, 11.135, 83.155))) * 24634.6345);
  float pane = step(0.5, aGlow.w) - step(1.5, aGlow.w);
  float lamp = step(1.5, aGlow.w) - step(2.5, aGlow.w);
  float lit = step(2.5, aGlow.w) - step(3.5, aGlow.w);
  float shed = step(3.5, aGlow.w);
  float lantern = lit + shed;
  vGlow = (pane * step(pick, uNight.x) * (0.7 + 0.3 * tone) + lamp + lit + shed * uNight.z) * uNight.y;
  vec3 warm = mix(vec3(1.0, 0.76, 0.42), vec3(1.0, 0.88, 0.6), lantern);
  vec3 own = aColor / max(max(aColor.r, aColor.g), max(aColor.b, 0.01));
  vGlowColor = mix(warm, mix(own, vec3(1.0), 0.25), lamp);
  vAlpha = max(vAlpha, 0.9 * vGlow);
#endif`;

export const THREE_MODEL_VERTEX = `
attribute vec3 aColor;
attribute vec4 aMaterial;
attribute vec4 aOverlay;
uniform vec4 uSun;
varying vec3 vColor;
varying vec2 vUv;
varying vec2 vLight;
varying float vTex;
varying float vAlpha;
varying float vDiffuse;
varying float vFacing;
varying vec4 vOverlay;
${GLOW_HEAD}
#include <common>
#include <shadowmap_pars_vertex>
void main() {
  #include <beginnormal_vertex>
  #include <defaultnormal_vertex>
  #include <begin_vertex>
  #include <project_vertex>
  #include <worldpos_vertex>
  #include <shadowmap_vertex>
  gl_Position.z -= aMaterial.w / ${DEPTH_RANGE.toFixed(1)};
  vec3 n = normalize(mat3(modelMatrix) * normal);
  vFacing = dot(n, uSun.xyz);
  vDiffuse = max(0.0, vFacing);
  vColor = aColor;
  vOverlay = aOverlay;
  vUv = uv;
  vLight = aMaterial.yz;
  vTex = floor(aMaterial.x + 0.5);
  vAlpha = fract(aMaterial.x + 0.5) * 2.0;
${GLOW_MAIN}
}`;

export const THREE_MODEL_FRAGMENT = `
uniform vec4 uSun;
uniform vec4 uDay;
uniform float uShade;
varying vec3 vColor;
varying vec2 vUv;
varying vec2 vLight;
varying float vTex;
varying float vAlpha;
varying float vDiffuse;
varying float vFacing;
varying vec4 vOverlay;
#ifdef MODEL_GLOW
varying float vGlow;
varying vec3 vGlowColor;
#endif
${samplers}
#include <common>
#include <packing>
#include <bsdfs>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
vec4 sampleMaterial(float i, vec2 at) {
  if (i < 0.5) return vec4(1.0);
${pick}
  return vec4(1.0);
}
void main() {
  float facing = smoothstep(0.0, ${FACING_FADE.toFixed(2)}, vFacing) * step(0.0001, vLight.y);
  float shade = 1.0 - uShade * facing * (1.0 - getShadowMask());
  vec3 light = (vLight.x + vLight.y * mix(uDay.w, vDiffuse, uSun.w)) * uDay.rgb * shade;
  vec4 t = sampleMaterial(vTex, vUv);
  vec3 color = mix(vColor * t.rgb, vOverlay.rgb, vOverlay.a) * light;
#ifdef MODEL_GLOW
  color = mix(color, vGlowColor, vGlow);
#endif
  gl_FragColor = vec4(color * vAlpha, vAlpha);
}`;
