export const WORLD_DEPTH_GLSL = `
float worldDepth(float depth) {
  vec2 origin = (uStageToWorld * vec3(0.0, 0.0, 1.0)).xy;
  float originDepth = dot(origin, uView.xy) * uView.z;
  return -(depth - originDepth) / 4096.0;
}`;
