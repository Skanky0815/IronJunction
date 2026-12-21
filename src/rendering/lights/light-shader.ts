import {
  FALLOFF_GLSL,
  GROUND_SHARE,
  LIGHT_ABOVE,
  LIGHT_WRAP,
  MODEL_GAIN,
} from './light-sources';

export const PANE_HASH = [
  'vec3(12.9898, 78.233, 45.164))) * 43758.5453',
  'vec3(39.3468, 11.135, 83.155))) * 24634.6345',
];

export const FIELD_VERTEX = `
in vec3 position;
in vec4 aSource;
in vec4 aTone;
in vec4 aPane;
in vec4 aPlace;
uniform vec4 uArea;
uniform vec4 uNight;
out vec2 vOff;
out vec4 vTone;
out vec2 vShape;
float paneLit(vec3 anchor, float kind) {
  vec3 cell = floor(anchor * 4.0);
  float pick = fract(sin(dot(cell, ${PANE_HASH[0]});
  float shade = fract(sin(dot(cell, ${PANE_HASH[1]});
  if (kind < 1.5) return step(pick, uNight.x) * (0.7 + 0.3 * shade);
  return kind < 3.5 ? 1.0 : uNight.z;
}
void main() {
  float lit = aPane.w > 0.5 ? paneLit(aPane.xyz + vec3(aPlace.xy, 0.0), aPane.w) : 1.0;
  vec2 ground = aSource.xy + position.xy * aSource.w;
  gl_Position = vec4((ground - uArea.xy) * uArea.z * 2.0 - 1.0, 0.0, 1.0);
  vOff = position.xy;
  vTone = vec4(aTone.rgb, aTone.a * lit);
  vShape = vec2(aSource.w, aSource.z);
}`;

export const FIELD_FRAGMENT = `
precision highp float;
in vec2 vOff;
in vec4 vTone;
in vec2 vShape;
layout(location = 0) out vec4 oTone;
layout(location = 1) out vec4 oAim;
${FALLOFF_GLSL}
void main() {
  float w = vTone.a * lightFalloff(length(vOff));
  oTone = vec4(vTone.rgb * w, w);
  oAim = vec4(-vOff * vShape.x * w, vShape.y * w, 0.0);
}`;

export const LAMP_UNIFORMS = `
uniform sampler2D uLightTone;
uniform sampler2D uLightAim;
uniform vec4 uLightArea;`;

export const LAMP_GLSL = `${LAMP_UNIFORMS}
vec3 lampLight(vec3 world, vec3 normal) {
  if (uLightArea.w < 0.002) return vec3(0.0);
  vec2 at = (world.xy - uLightArea.xy) * uLightArea.z;
  vec4 tone = texture2D(uLightTone, at);
  if (tone.a < 0.0005) return vec3(0.0);
  vec3 aim = texture2D(uLightAim, at).xyz;
  vec3 to = vec3(aim.xy, aim.z - world.z * tone.a);
  float facing = max(0.0, dot(normal, normalize(to)));
  float below = smoothstep(-${LIGHT_ABOVE.toFixed(1)}, 0.4, to.z / tone.a);
  return tone.rgb * (${LIGHT_WRAP.toFixed(2)} + ${(1 - LIGHT_WRAP).toFixed(2)} * facing) * below * uLightArea.w;
}`;

export const MODEL_LAMP_GAIN = MODEL_GAIN.toFixed(2);

export const GROUND_LIGHT_VERTEX = `
varying vec3 vWorld;
void main() {
  vec4 world = modelMatrix * vec4(position, 1.0);
  vWorld = world.xyz;
  gl_Position = projectionMatrix * viewMatrix * world;
}`;

export const GROUND_LIGHT_FRAGMENT = `
varying vec3 vWorld;
${LAMP_GLSL}
void main() {
  vec3 light = lampLight(vWorld, vec3(0.0, 0.0, 1.0)) * ${GROUND_SHARE.toFixed(2)};
  if (light.r < 0.002) discard;
  vec2 grain = gl_FragCoord.xy * vec2(0.1031, 0.1030);
  light += (fract(sin(dot(floor(gl_FragCoord.xy) + grain, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 255.0;
  gl_FragColor = vec4(light, 0.0);
}`;

export const HAZE_GLSL = `
uniform vec4 uHaze;
vec3 hazed(vec3 color, float far) {
  float distanceM=1./gl_FragCoord.w;
  if(distanceM>1.001) {
    float mist=.14*smoothstep(50.,400.,distanceM)+.68*smoothstep(400.,850.,distanceM);
    return mix(color,uHaze.rgb,mist);
  }
  return mix(color, uHaze.rgb, uHaze.a * smoothstep(0.1, 1.0, far));
}`;
