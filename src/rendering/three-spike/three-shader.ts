// SPIKE: the Pixi model lighting (gpu-shader.ts) rebuilt on Three's shadow
// chunks. Textures are replaced by their average colour (uAvg per slot).
export const MODEL_VERTEX = /* glsl */ `
attribute vec4 aColor;
attribute vec4 aMaterial;
attribute vec4 aOverlay;
uniform vec3 uAvg[9];
uniform vec4 uSun;
varying vec3 vBase;
varying vec2 vLight;
varying float vAlpha;
varying float vDiffuse;
varying vec4 vOverlay;
#include <common>
#include <shadowmap_pars_vertex>
void main() {
  #include <beginnormal_vertex>
  #include <defaultnormal_vertex>
  #include <begin_vertex>
  #include <project_vertex>
  #include <worldpos_vertex>
  #include <shadowmap_vertex>
  gl_Position.z -= aMaterial.w / 4096.0;
  int slot = int(floor(aMaterial.x + 0.5));
  vBase = aColor.rgb * uAvg[slot];
  vLight = aMaterial.yz;
  vAlpha = fract(aMaterial.x + 0.5) * 2.0;
  vOverlay = aOverlay;
  vec3 n = normalize(mat3(modelMatrix) * normal);
  vDiffuse = max(0.0, dot(n, uSun.xyz));
}`;

export const MODEL_FRAGMENT = /* glsl */ `
uniform vec4 uSun;
uniform vec4 uDay;
varying vec3 vBase;
varying vec2 vLight;
varying float vAlpha;
varying float vDiffuse;
varying vec4 vOverlay;
#include <common>
#include <packing>
#include <bsdfs>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
  float shadow = getShadowMask();
  float lit = mix(uDay.w, vDiffuse * shadow, uSun.w);
  float shade = mix(1.0, 0.8, (1.0 - shadow) * uSun.w);
  vec3 light = (vLight.x + vLight.y * lit) * shade * uDay.rgb;
  vec3 color = mix(vBase, vOverlay.rgb, vOverlay.a) * light;
  gl_FragColor = vec4(color * vAlpha, vAlpha);
}`;
