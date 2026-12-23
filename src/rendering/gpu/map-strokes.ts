import { Geometry, Mesh, Shader, UniformGroup } from '../scene';
import type { Container } from '../scene';
import type { Vec3 } from '../modular/assembly';
import { view } from './gpu-model';
import { WORLD_DEPTH_GLSL } from './gpu-depth';

const vertex = `
in vec3 aPosition;
in vec2 aOffset;
in float aSide;
uniform mat3 uProjectionMatrix,uWorldTransformMatrix,uTransformMatrix,uStageToWorld;
uniform vec4 uView;
uniform float uRadius;
out float vOffset;
${WORLD_DEPTH_GLSL}
void main() {
  float pixel=length(uStageToWorld[0].xy)/uWorldTransformMatrix[1].y;
  vOffset=aSide*(uRadius+pixel);
  vec2 ground=aPosition.xy+aOffset*vOffset;
  vec2 p=ground-aPosition.z*uView.z*uView.xy;
  float depth=dot(ground,uView.xy)*uView.z+aPosition.z;
  mat3 mvp=uProjectionMatrix*uWorldTransformMatrix*uTransformMatrix;
  gl_Position=vec4((mvp*vec3(p,1.)).xy,worldDepth(depth),1.);
}`;

const fragment = `
in float vOffset;
uniform vec4 uColor,uDay;
uniform float uRadius;
uniform bool uWire;
out vec4 color;
void main(){
  float pixel=max(fwidth(vOffset),0.00001);
  float d=abs(vOffset);
  float alpha=clamp((uRadius-d)/pixel+0.5,0.,min(1.,2.*uRadius/pixel))*uColor.a;
  vec3 rgb=uColor.rgb;
  if(uWire){
    float shine=clamp((0.004-d)/pixel+0.5,0.,min(1.,0.008/pixel));
    rgb=mix(rgb,vec3(150.,154.,134.)/255.,shine)*uDay.rgb;
  }
  color=vec4(rgb*alpha,alpha);
}`;

function normal(a: Vec3, b: Vec3) {
  const x = a.y - b.y,
    y = b.x - a.x;
  const length = Math.hypot(x, y) || 1;
  return { x: x / length, y: y / length };
}

function join(line: Vec3[], i: number) {
  const p = line[i];
  if (!i) return normal(p, line[1]);
  if (i === line.length - 1) return normal(line[i - 1], p);
  const a = normal(line[i - 1], p),
    b = normal(p, line[i + 1]);
  const d = Math.max(0.25, 1 + a.x * b.x + a.y * b.y);
  return { x: (a.x + b.x) / d, y: (a.y + b.y) / d };
}

export function strokeGeometry(paths: Vec3[][]) {
  const positions: number[] = [],
    offsets: number[] = [],
    sides: number[] = [],
    indices: number[] = [];
  for (const path of paths) {
    if (path.length < 2) continue;
    path.forEach((p, i) => {
      const k = sides.length,
        m = join(path, i);
      positions.push(p.x, p.y, p.z, p.x, p.y, p.z);
      offsets.push(m.x, m.y, m.x, m.y);
      sides.push(-1, 1);
      if (i) indices.push(k - 2, k - 1, k, k, k - 1, k + 1);
    });
  }
  return new Geometry({
    attributes: {
      aPosition: { buffer: new Float32Array(positions), format: 'float32x3' },
      aOffset: { buffer: new Float32Array(offsets), format: 'float32x2' },
      aSide: { buffer: new Float32Array(sides), format: 'float32' },
    },
    indexBuffer: new Uint32Array(indices),
  });
}

export function addStrokes(
  parent: Container,
  paths: Vec3[][],
  color: number,
  width: number,
  alpha: number,
  wire = false,
) {
  if (!paths.length) return;
  const rgba = new Float32Array([
    (color >> 16) / 255,
    ((color >> 8) & 255) / 255,
    (color & 255) / 255,
    alpha,
  ]);
  const style = new UniformGroup({
    uColor: { value: rgba, type: 'vec4<f32>' },
    uRadius: { value: width / 2, type: 'f32' },
    uWire: { value: wire, type: 'bool' },
  });
  const shader = Shader.from({
    gl: { vertex, fragment },
    resources: { view, style },
  });
  const geometry = strokeGeometry(paths);
  const mesh = new Mesh({ geometry, shader });
  mesh.state.depthTest = wire;
  mesh.once('destroyed', () => geometry.destroy(true));
  parent.addChild(mesh);
}
