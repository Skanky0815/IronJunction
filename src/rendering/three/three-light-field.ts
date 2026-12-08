import {
  BufferAttribute,
  CustomBlending,
  DynamicDrawUsage,
  GLSL3,
  HalfFloatType,
  InstancedBufferGeometry,
  InstancedInterleavedBuffer,
  InterleavedBufferAttribute,
  LinearFilter,
  Mesh,
  OneFactor,
  RawShaderMaterial,
  Vector4,
  WebGLRenderTarget,
} from 'three';
import type { IUniform, WebGLRenderer } from 'three';
import { FIELD_FLOATS } from '../lights/light-field';
import type { FieldArea } from '../lights/light-field';
import { FIELD_FRAGMENT, FIELD_VERTEX } from '../lights/light-shader';

const START = 256;
const ATTRIBUTES = ['aSource', 'aTone', 'aPane', 'aPlace'];

export const fieldSupported = (three: WebGLRenderer) =>
  three.extensions.has('EXT_color_buffer_float') ||
  three.extensions.has('EXT_color_buffer_half_float');

function fieldTarget(size: number) {
  return new WebGLRenderTarget(size, size, {
    count: 2,
    type: HalfFloatType,
    depthBuffer: false,
    generateMipmaps: false,
    minFilter: LinearFilter,
    magFilter: LinearFilter,
  });
}

function fieldMaterial(night: IUniform) {
  return new RawShaderMaterial({
    glslVersion: GLSL3,
    vertexShader: FIELD_VERTEX,
    fragmentShader: FIELD_FRAGMENT,
    uniforms: { uArea: { value: new Vector4() }, uNight: night },
    blending: CustomBlending,
    blendSrc: OneFactor,
    blendDst: OneFactor,
    depthTest: false,
    depthWrite: false,
  });
}

function fieldGeometry(capacity: number) {
  const geometry = new InstancedBufferGeometry(),
    records = new InstancedInterleavedBuffer(
      new Float32Array(capacity * FIELD_FLOATS),
      FIELD_FLOATS,
    );
  records.setUsage(DynamicDrawUsage);
  geometry.setAttribute(
    'position',
    new BufferAttribute(
      new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]),
      3,
    ),
  );
  geometry.setIndex([0, 1, 2, 0, 2, 3]);
  ATTRIBUTES.forEach((name, i) =>
    geometry.setAttribute(
      name,
      new InterleavedBufferAttribute(records, 4, i * 4),
    ),
  );
  geometry.instanceCount = 0;
  return { geometry, records, capacity };
}

function fieldMesh(material: RawShaderMaterial) {
  const mesh = new Mesh<InstancedBufferGeometry>(undefined, material);
  let shape = fieldGeometry(START);
  mesh.geometry = shape.geometry;
  mesh.frustumCulled = false;
  mesh.matrixAutoUpdate = false;
  mesh.matrixWorldAutoUpdate = false;
  const fit = (count: number) => {
    if (count <= shape.capacity) return shape;
    shape.geometry.dispose();
    shape = fieldGeometry(Math.max(count, shape.capacity * 2));
    mesh.geometry = shape.geometry;
    return shape;
  };
  return { mesh, fit, shape: () => shape };
}

export function createLightField(size: number, night: IUniform) {
  const target = fieldTarget(size),
    material = fieldMaterial(night),
    { mesh, fit, shape } = fieldMesh(material);
  return {
    size,
    target,
    mesh,
    records: (count: number) => fit(count).records.array as Float32Array,
    load(count: number) {
      const { geometry, records } = shape();
      geometry.instanceCount = count;
      records.clearUpdateRanges();
      records.addUpdateRange(0, count * FIELD_FLOATS);
      records.needsUpdate = true;
    },
    aim(area: FieldArea) {
      material.uniforms.uArea.value.set(area.x, area.y, 1 / area.span, 0);
    },
    dispose() {
      shape().geometry.dispose();
      material.dispose();
      target.dispose();
    },
  };
}
export type LightField = ReturnType<typeof createLightField>;
