import {
  CAB_TREE_GLSL,
  CARD_ALPHA,
  COVERAGE_GLSL,
  LEVEL_DITHER,
} from '../vegetation-orientation';
import { CANOPY, CARD_HEIGHT } from './tree-cards';
import { CLEARING_GRAIN, clearingGlsl } from '../vegetation-clearing';
import { HAZE_GLSL } from '../lights/light-shader';

export const TREE_VERTEX = `
${CAB_TREE_GLSL}
attribute vec3 aSite;
uniform vec4 uView;
uniform vec4 uCard;
uniform vec4 uToSun;
uniform float uReach;
varying vec2 vUv;
varying float vFade;
varying float vFar;
${clearingGlsl('(m * vec4(P, 0.0, 1.0)).xy', 'mat4 m')}
#include <common>
#include <shadowmap_pars_vertex>
void main() {
  vec2 corner = position.xy * aSite.z;
  if (uCard.z <= uCard.y) {
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    return;
  }
  vec2 c = corner * vec2(1.0, uCard.x);
  vec2 offset = vec2(c.x * uView.y + c.y * uView.x, -c.x * uView.x + c.y * uView.y);
  gl_Position = projectionMatrix * vec4(aSite.xy + offset, 0.0, 1.0);
  gl_Position.z = (projectionMatrix * vec4(aSite.xy, 0.0, 1.0)).z;
  vUv = uv;
  vFar = gl_Position.y * 0.5 + 0.5;
  if(uCard.w>0.){
    gl_Position=uprightTree(projectionMatrix,aSite.xy,corner);
    vFar=gl_Position.w/850.;
    vFade=0.;
  }else vFade = clearingFade(aSite.xy, aSite.z, vec4(uView.xyz, uCard.x), projectionMatrix);
#if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
  vec3 p = vec3(aSite.xy + vec2(uView.y, -uView.x) * corner.x, max(0.0, -corner.y) * ${CARD_HEIGHT.toFixed(4)});
  p += uToSun.xyz * (uReach * aSite.z);
  vDirectionalShadowCoord[0] = directionalShadowMatrix[0] * vec4(p, 1.0);
#endif
}`;

export const TREE_FRAGMENT = `
uniform sampler2D uMap;
uniform vec4 uDay;
uniform vec4 uCard;
uniform float uShade;
varying vec2 vUv;
varying float vFade;
varying float vFar;
${HAZE_GLSL}
#include <common>
#include <packing>
#include <bsdfs>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
${COVERAGE_GLSL}
void main() {
  vec4 color = texture2D(uMap, vUv);
  float a = sharpened(coverage(color.a, vUv, vec2(textureSize(uMap, 0))), ${CARD_ALPHA});
  if (a < 0.02) discard;
  float level = ${LEVEL_DITHER};
  if (level < uCard.y || level >= uCard.z) discard;
  ${CLEARING_GRAIN}
  float shade = 1.0 - uShade * (1.0 - getShadowMask());
  vec3 straight = color.rgb / max(color.a, 0.001);
  gl_FragColor = vec4(hazed(straight * uDay.rgb * shade, vFar) * a, a);
}`;

export const TREE_SHADOW_VERTEX = `
attribute vec3 aSite;
uniform vec3 uSunCard;
varying vec2 vUv;
void main() {
  vec2 corner = position.xy * aSite.z;
  vec3 p = vec3(aSite.xy + uSunCard.xy * corner.x, -corner.y * uSunCard.z);
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
  vUv = uv;
}`;

export const TREE_SHADOW_FRAGMENT = `
uniform sampler2D uMap;
varying vec2 vUv;
${COVERAGE_GLSL}
void main() {
  if (coverage(texture2D(uMap, vUv).a, vUv, vec2(textureSize(uMap, 0))) < ${CARD_ALPHA}) discard;
  gl_FragColor = vec4(1.0);
}`;

export const CANOPY_VERTEX = `
attribute vec4 aSite;
varying vec2 vLocal;
varying vec2 vWorld;
void main() {
  vec2 local = position.xy * vec2(${CANOPY.width.toFixed(1)}, ${CANOPY.depth.toFixed(1)}) * aSite.z;
  float c = cos(aSite.w);
  float s = sin(aSite.w);
  vec2 ground = aSite.xy + vec2(local.x * c - local.y * s, local.x * s + local.y * c);
  gl_Position = projectionMatrix * viewMatrix * vec4(ground, ${CANOPY.height.toFixed(1)} * position.z * aSite.z, 1.0);
  vLocal = position.xy;
  vWorld = ground + position.z * 7.3;
}`;

export const CANOPY_FRAGMENT = `
varying vec2 vLocal;
varying vec2 vWorld;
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
void main() {
  float crowns = noise(vWorld / 3.1);
  float leaves = noise(vWorld / 0.9 + 31.7);
  if (length(vLocal) + crowns * 0.45 + leaves * 0.2 > 1.12) discard;
  gl_FragColor = vec4(1.0);
}`;
