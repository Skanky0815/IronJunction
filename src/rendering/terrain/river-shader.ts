import { WORLD_DEPTH_GLSL } from '../gpu/gpu-depth';
import { TERRAIN_GLSL } from './terrain-glsl';
import { HAZE_GLSL } from '../lights/light-shader';

export const RIVER_VERTEX = `
in vec3 aPosition;
in float aEdge;
in vec2 aFlow;
out vec2 vWorld;
out float vEdge;
out vec2 vFlow;
out float vSky;
out float vFar;
uniform mat4 uCabProjection;
uniform bool uDriving;
uniform mat3 uProjectionMatrix;
uniform mat3 uWorldTransformMatrix;
uniform mat3 uTransformMatrix;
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
  vWorld = g;
  vFar = gl_Position.y * 0.5 + 0.5;
  if (uDriving) {
    gl_Position=uCabProjection*vec4(aPosition,1.);
    vFar=gl_Position.w/850.;
  }
  vEdge = aEdge;
  vFlow = aFlow;
  vSky = clamp(0.22 + 0.22 * uView.z, 0.2, 0.55);
}`;

export const RIVER_BANK_FRAGMENT = `
in vec2 vWorld;
in float vEdge;
in vec2 vFlow;
in float vSky;
in float vFar;
out vec4 finalColor;
uniform vec4 uLook;
uniform vec4 uShore;
uniform sampler2D uMeadow;
uniform sampler2D uMud;
uniform vec3 uMeadowTint;
uniform vec3 uMudTint;
uniform vec4 uDay;
${TERRAIN_GLSL}
${HAZE_GLSL}
void main() {
  float ragged = fbm(vWorld / 3.0) - 0.5;
  vec3 grass = layer(uMeadow, uMeadowTint, vWorld, 0.0, 1.0);
  vec3 mud = layer(uMud, uMudTint, vWorld, 6.0, 1.0);
  float wet = 1.0 - smoothstep(-0.4, uShore.x + ragged * 2.0, vEdge);
  vec3 color = mix(grass, mud, wet);
  color *= mix(0.62, 1.0, smoothstep(-3.0, 0.0, vEdge));
  float a = 1.0 - smoothstep(uShore.y + ragged * 2.5, uShore.z, vEdge);
  finalColor = vec4(hazed(finish(color, vWorld) * uDay.rgb, vFar) * a, a);
}`;

export const RIVER_WATER_FRAGMENT = `
in vec2 vWorld;
in float vEdge;
in vec2 vFlow;
in float vSky;
in float vFar;
out vec4 finalColor;
uniform vec4 uLook;
uniform vec4 uDay;
${TERRAIN_GLSL}
${HAZE_GLSL}
void main() {
  vec2 f = normalize(vFlow);
  vec2 q = vec2(dot(vWorld, f), dot(vWorld, vec2(-f.y, f.x)));
  float ripple = fbm(vec2(q.x * 0.07, q.y * 0.28)) * 0.7 + fbm(vec2(q.x * 0.22, q.y * 0.7)) * 0.3;
  float glint = smoothstep(0.78, 0.9, noise(vec2(q.x * 0.45, q.y * 1.6))) * smoothstep(0.45, 0.7, ripple);
  float depth = smoothstep(0.0, 6.0, -vEdge);
  vec3 color = mix(vec3(0.45, 0.5, 0.4), vec3(0.2, 0.3, 0.3), depth);
  float sky = vSky;
  color = mix(color, vec3(0.66, 0.74, 0.76), sky * (0.45 + 0.4 * ripple));
  color += vec3(0.06) * glint * (0.5 + sky);
  color = mix(color, vec3(0.55, 0.58, 0.5), (1.0 - smoothstep(0.0, 0.7, -vEdge)) * 0.25);
  float a = mix(0.5, 0.9, depth);
  finalColor = vec4(hazed(color * uDay.rgb, vFar) * a, a);
}`;
