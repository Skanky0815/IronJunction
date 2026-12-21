export const CAB_HEAD = `
#ifdef MODEL_CAB
varying vec3 vCabPoint;
varying vec3 vCabNormal;
varying vec3 vCabEye;
float cabGrain(vec3 p) {
  vec3 q = fract(floor(p)*vec3(.1031,.103,.0973));
  q += dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
#endif`;

export const CAB_VERTEX = `
#ifdef MODEL_CAB
  vCabPoint = transformed;
  vCabNormal = objectNormal;
  vec4 eye = inverse(projectionMatrix) * vec4(0., 0., 1., 0.);
  vec3 ray = abs(eye.w) > 0.0001 ? eye.xyz / eye.w - vWorld : vec3(0.,1.,1.);
  #ifdef USE_INSTANCING
    vCabEye = ray * mat3(modelMatrix * instanceMatrix);
  #else
    vCabEye = ray * mat3(modelMatrix);
  #endif
#endif`;

export const CAB_FINISH = `
#ifdef MODEL_CAB
  vec3 n = normalize(vCabNormal);
  vec3 viewDir = normalize(vCabEye);
  if(dot(n,viewDir)<0.) n=-n;
  vec3 reflection = reflect(-viewDir,n);
  float grain = dot(t.rgb,vec3(0.3,0.6,0.1));
  float finish = vTex>0.5 ? clamp(0.63+grain*1.6,0.66,1.42) : 1.;
  float metal = 1.-smoothstep(0.54,0.85,vColor.r);
  float wear = cabGrain(vCabPoint*vec3(380.,380.,270.))-.5;
  float detail = 1.-smoothstep(.002,.007,length(fwidth(vCabPoint)));
  finish *= 1.+wear*detail*metal*.078;
  float rim = pow(max(0.,1.-abs(dot(n,viewDir))),3.);
  vec3 window = normalize(vec3(-3.18,1.22,2.71)-vCabPoint);
  float shine = pow(max(0.,dot(window,reflection)),13.);
  float side = pow(max(0.,dot(normalize(vec3(-3.24,-1.2,2.58)-vCabPoint),reflection)),24.);
  float ambient = 0.17+0.18*max(0.,n.z)+0.21*max(dot(n,window),0.);
  vec3 sky = vec3(0.82,0.94,1.)*mix(uDay.rgb,vec3(uDay.g),0.64);
  color = vColor*finish*(mix(light,vec3(light.g),.64)*.86+sky*ambient);
  color += sky*(0.54*shine+0.37*side+rim*0.15)*finish*metal;
#endif`;
