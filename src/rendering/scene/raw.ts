import * as T from 'three';
import { vegetationView } from '../gpu/cab-vegetation';
import { bindDetail } from '../gpu/model-detail';
import { reliefVisibility } from './relief';
import { Matrix } from './math';
import { Mesh, UniformGroup } from './mesh';
import type { Geometry, Buffer } from './mesh';
import { TextureSource } from './texture';
import { releasable, trackUploads } from '../gpu/gpu-release';

function attribute(
  buffer: Buffer,
  format: string,
  instance: boolean,
  uploaded: (b: Buffer) => void,
  drop: boolean,
) {
  const Attribute = instance ? T.InstancedBufferAttribute : T.BufferAttribute;
  const attr = new Attribute(
    buffer.data,
    Number(format.split('x')[1] ?? 1),
    format.includes('norm'),
  );
  attr.onUpload(() => {
    uploaded(buffer);
    if (drop) (attr as { array: T.TypedArray | null }).array = null;
  });
  return attr;
}
function bindGeometry(g: Geometry) {
  const uploaded = trackUploads(g);
  const result = new T.InstancedBufferGeometry();
  result.instanceCount = g.instanceCount;
  const updates: (() => void)[] = [];
  const bind = (b: Buffer, format: string, instance = false) => {
    const attr = attribute(b, format, instance, uploaded, releasable(g));
    let version = b.version;
    updates.push(() => {
      if (version === b.version) return;
      version = b.version;
      attr.array = b.data;
      attr.needsUpdate = true;
    });
    return attr;
  };
  for (const [name, a] of Object.entries(g.attributes))
    result.setAttribute(name, bind(a.buffer, a.format, a.instance));
  result.setIndex(bind(g.indexBuffer, 'uint32'));
  result.setDrawRange(0, g.indexCount || g.indexBuffer.data.length);
  bindDetail(g, result);
  g.once('destroy', () => result.dispose());
  return {
    result,
    update() {
      for (const fn of updates) fn();
    },
  };
}
export function matrix(m: Matrix, out = new T.Matrix3()) {
  return out.set(m.a, m.c, m.tx, m.b, m.d, m.ty, 0, 0, 1);
}
export type Frame = {
  projection: T.Matrix3;
  stage: T.Matrix3;
  cab: T.Matrix4;
  frustum: T.Frustum | null;
  revision: number;
};
const code = (s: string) =>
  'precision highp float;\nprecision highp int;\n' +
  s.replace(/^#version 300 es\s*/, '');
function uniforms(node: Mesh, frame: Frame) {
  const values: Record<string, T.IUniform> = {
    uCabProjection: { value: frame.cab },
    uDriving: {
      get value() {
        return !!frame.frustum;
      },
    },
    uProjectionMatrix: { value: frame.projection },
    uWorldTransformMatrix: { value: frame.stage },
    uTransformMatrix: { value: new T.Matrix3() },
  };
  const update: (() => void)[] = [];
  for (const [name, resource] of Object.entries(node.shader?.resources ?? {})) {
    if (resource instanceof TextureSource)
      values[name] = { value: resource.native };
    if (!(resource instanceof UniformGroup)) continue;
    for (const [key, value] of Object.entries(resource.uniforms)) {
      const entry = (values[key] = {
        value: value instanceof Matrix ? matrix(value) : value,
      });
      if (value instanceof Matrix)
        update.push(() => matrix(value, entry.value as T.Matrix3));
      else if (typeof value === 'number')
        update.push(() => (entry.value = resource.uniforms[key]));
    }
  }
  if (node.texture) values.uTexture = { value: node.texture.source.native };
  return bindUniforms(node, values, update);
}
function bindUniforms(
  node: Mesh,
  values: Record<string, T.IUniform>,
  update: (() => void)[],
) {
  return {
    values,
    sync() {
      matrix(node.groupTransform, values.uTransformMatrix.value);
      for (const fn of update) fn();
    },
  };
}
const simple = {
  vertex:
    'in vec2 aPosition;in vec2 aUv;out vec2 uv;uniform mat3 uProjectionMatrix,uWorldTransformMatrix,uTransformMatrix;void main(){uv=aUv;gl_Position=vec4((uProjectionMatrix*uWorldTransformMatrix*uTransformMatrix*vec3(aPosition,1.)).xy,0.,1.);}',
  fragment:
    'in vec2 uv;uniform sampler2D uTexture;out vec4 color;void main(){color=texture(uTexture,uv);}',
};
function material(node: Mesh, values: Record<string, T.IUniform>) {
  const program = node.shader?.gl ?? simple;
  return new T.RawShaderMaterial({
    glslVersion: T.GLSL3,
    vertexShader: code(program.vertex),
    fragmentShader: code(program.fragment),
    uniforms: values,
    transparent: true,
    side: T.DoubleSide,
    forceSinglePass: true,
    premultipliedAlpha: true,
    depthTest: node.state.depthTest,
    depthWrite: node.state.depthMask,
    depthFunc: T.LessDepth,
    blending: node.blendMode === 'add' ? T.AdditiveBlending : T.NormalBlending,
  });
}
function prepareMesh(
  node: Mesh,
  frame: Frame,
  geometry: T.InstancedBufferGeometry,
  values: Record<string, T.IUniform>,
) {
  const surface = material(node, values);
  const local = values.uTransformMatrix.value;
  const visibility = reliefVisibility(
    node,
    frame,
    local,
    values.uView?.value,
    geometry,
  );
  const mesh = new T.Mesh(geometry, visibility?.grouped ? [surface] : surface);
  const vegetation = vegetationView(
    node.geometry,
    geometry,
    frame,
    local,
    values.uCard?.value,
  );
  mesh.frustumCulled = false;
  node.once('destroyed', () => surface.dispose());
  return { mesh, visibility, vegetation };
}
function build(
  node: Mesh,
  frame: Frame,
  bound: ReturnType<typeof bindGeometry>,
) {
  const { values, sync } = uniforms(node, frame);
  const { mesh, visibility, vegetation } = prepareMesh(
    node,
    frame,
    bound.result,
    values,
  );
  return () => {
    sync();
    if (visibility && !visibility.update()) return null;
    bound.update();
    vegetation?.();
    if (!bound.result.instanceCount) return null;
    return mesh;
  };
}
export function rawMeshes(frame: Frame) {
  const geometries = new WeakMap<Geometry, ReturnType<typeof bindGeometry>>();
  const cache = new WeakMap<Mesh, () => T.Mesh | null>();
  return (node: Mesh) => {
    let fn = cache.get(node);
    if (!fn) {
      const g = node.geometry,
        bound = geometries.get(g) ?? bindGeometry(g);
      geometries.set(g, bound);
      fn = build(node, frame, bound);
      cache.set(node, fn);
    }
    return fn();
  };
}
