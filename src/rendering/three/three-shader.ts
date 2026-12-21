import { CAB_HEAD, CAB_VERTEX, CAB_FINISH } from './cab-shader';
import {
  CUTOUT_SAMPLE,
  FOLIAGE_SHADE_LIFT,
  GLOW_VERTEX,
  MATERIAL_SAMPLERS,
  POSE_GLSL,
  SAMPLE_MATERIAL,
  SAMPLERS,
} from '../gpu/gpu-shader';
import { LETTER_BIAS, LETTER_SLOT_GLSL } from '../lettering/letter-shader';
import { HAZE_GLSL, LAMP_GLSL, MODEL_LAMP_GAIN } from '../lights/light-shader';
import { DEPTH_RANGE } from './three-projection';

export const SHADOW_SHADE = 0.32;
export const FACING_FADE = 0.12;
export const FOOT_SHADE = { depth: 0.16, height: 0.5 };

export function footShade(height: number, upward: number) {
  if (height < -0.05) return 1;
  const t = Math.min(1, Math.max(0, height / FOOT_SHADE.height)),
    rise = t * t * (3 - 2 * t);
  return 1 - FOOT_SHADE.depth * (1 - rise) * (1 - Math.abs(upward));
}

const GLOW_HEAD = `
#ifdef MODEL_GLOW
attribute vec4 aGlow;
uniform vec4 uNight;
#ifdef USE_INSTANCING
attribute vec3 aPlace;
#define uPlace vec4(aPlace.xy, 0.0, 0.0)
#else
uniform vec4 uPlace;
#endif
varying float vGlow;
varying vec3 vGlowColor;
#endif`;

const LETTER_HEAD = `
#ifdef MODEL_LETTERS
attribute vec4 aGlyph;
#ifdef USE_INSTANCING
attribute vec3 aPlace;
#define uText aPlace.z
#else
uniform float uText;
#endif${LETTER_SLOT_GLSL}
#endif`;

const LETTER_POINT = `
  vUv = uv;
#ifdef MODEL_LETTERS
  if (aGlyph.x > -0.5) {
    vec4 slot = numberSlot(aGlyph.x, uText);
    transformed += aGlyph.yzw * slot.y;
    vUv += glyphCell(slot.x);
  }
#endif`;

const GLOW_MAIN = `
#ifdef MODEL_GLOW${GLOW_VERTEX}
#endif`;

const POSE_HEAD = `
#ifdef MODEL_POSE
attribute float aBone;${POSE_GLSL}
#endif`;

export const POSE_POINT = `
#ifdef MODEL_POSE
  transformed = (poseMatrix(aBone) * vec4(transformed, 1.0)).xyz;
#endif`;

const POSE_NORMAL = `
#ifdef MODEL_POSE
  objectNormal = normalize(mat3(poseMatrix(aBone)) * objectNormal);
#endif`;

export const POSE_DEPTH_HEAD = `#define MODEL_POSE 1${POSE_HEAD}`;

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
varying vec3 vWorld;
varying vec3 vNormal;
varying vec2 vPlace;
${CAB_HEAD}
${GLOW_HEAD}${POSE_HEAD}${LETTER_HEAD}
#include <common>
#include <shadowmap_pars_vertex>
void main() {
  #include <beginnormal_vertex>${POSE_NORMAL}
  #include <defaultnormal_vertex>
  #include <begin_vertex>${POSE_POINT}${LETTER_POINT}
  #include <project_vertex>
  #include <worldpos_vertex>
  #include <shadowmap_vertex>
  gl_Position.z -= aMaterial.w / ${DEPTH_RANGE.toFixed(1)};
#ifdef USE_INSTANCING
  vec3 n = normalize(mat3(modelMatrix) * (mat3(instanceMatrix) * objectNormal));
  vWorld = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).xyz;
#else
  vec3 n = normalize(mat3(modelMatrix) * objectNormal);
  vWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;
#endif
  ${CAB_VERTEX}
  vNormal = n;
  vPlace = vec2(gl_Position.y * 0.5 + 0.5, transformed.z);
  vFacing = dot(n, uSun.xyz);
  vDiffuse = max(0.0, vFacing);
  vColor = aColor;
  vOverlay = aOverlay;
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
varying vec3 vWorld;
varying vec3 vNormal;
varying vec2 vPlace;
${CAB_HEAD}
#ifdef MODEL_GLOW
varying float vGlow;
varying vec3 vGlowColor;
#endif
#ifdef MODEL_LETTERS
uniform sampler2D uAtlas;
#endif
${MATERIAL_SAMPLERS}
#include <common>
#include <packing>
#include <bsdfs>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
${SAMPLE_MATERIAL}
${LAMP_GLSL}
${HAZE_GLSL}
void main() {
  float facing = smoothstep(0.0, ${FACING_FADE.toFixed(2)}, vFacing) * step(0.0001, vLight.y);
  float shade = 1.0 - uShade * facing * (1.0 - getShadowMask());
  shade = mix(shade, 1.0, ${FOLIAGE_SHADE_LIFT} * step(${SAMPLERS}.5, vTex));
  vec3 normal = normalize(vNormal);
  float foot = (1.0 - smoothstep(0.0, ${FOOT_SHADE.height.toFixed(2)}, vPlace.y)) * step(-0.05, vPlace.y) * (1.0 - abs(normal.z));
  shade *= 1.0 - ${FOOT_SHADE.depth.toFixed(2)} * foot;
  vec3 light = (vLight.x + vLight.y * mix(uDay.w, vDiffuse, uSun.w)) * uDay.rgb * shade;
  light += lampLight(vWorld, normal) * ${MODEL_LAMP_GAIN};
#ifdef MODEL_LETTERS
  float cover = texture2D(uAtlas, vUv, ${LETTER_BIAS.toFixed(1)}).r;
  gl_FragColor = vec4(hazed(vColor * light, vPlace.x) * cover, cover);
#else
  ${CUTOUT_SAMPLE}
  vec3 color = mix(vColor * t.rgb, vOverlay.rgb, vOverlay.a) * light;
  ${CAB_FINISH}
#ifdef MODEL_GLOW
  color = mix(color, vGlowColor, vGlow);
#endif
  gl_FragColor = vec4(hazed(color, vPlace.x) * vAlpha, vAlpha);
#endif
}`;
