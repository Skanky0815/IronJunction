import {
  BufferAttribute,
  BufferGeometry,
  DynamicDrawUsage,
  Sphere,
  Vector3,
} from 'three';
import type { TypedArray } from 'three';
import type { Buffer, Geometry } from 'pixi.js';
import { releasable, releaseNow } from '../gpu/gpu-release';

type Spec = [target: string, source: string, size: number, normalized: boolean];
const ATTRIBUTES: Spec[] = [
  ['position', 'aPosition', 3, false],
  ['normal', 'aNormal', 4, true],
  ['aColor', 'aColor', 4, true],
  ['uv', 'aUv', 2, false],
  ['aMaterial', 'aMaterial', 4, false],
  ['aOverlay', 'aOverlay', 4, true],
  ['aGlow', 'aGlow', 4, false],
];

export type ModelGeometry = {
  geometry: BufferGeometry;
  glow: boolean;
  moving: (Buffer & { _updateID: number }) | null;
  seen: number;
};

export function boundingSphere(position: ArrayLike<number>) {
  const min = [Infinity, Infinity, Infinity],
    max = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < position.length; i++) {
    const k = i % 3,
      v = position[i];
    if (v < min[k]) min[k] = v;
    if (v > max[k]) max[k] = v;
  }
  if (!position.length) return new Sphere(new Vector3(), 0);
  const center = new Vector3(
    (min[0] + max[0]) / 2,
    (min[1] + max[1]) / 2,
    (min[2] + max[2]) / 2,
  );
  return new Sphere(
    center,
    Math.hypot(max[0] - min[0], max[1] - min[1], max[2] - min[2]) / 2,
  );
}

function releaseOnUpload(source: Geometry, attributes: BufferAttribute[]) {
  let waiting = attributes.length;
  for (const attribute of attributes)
    attribute.onUpload(function (this: BufferAttribute) {
      (this as { array: TypedArray | null }).array = null;
      if (--waiting === 0) releaseNow(source);
    });
}

function build(source: Geometry): ModelGeometry {
  const geometry = new BufferGeometry(),
    attributes: BufferAttribute[] = [],
    fixed = releasable(source);
  for (const [target, name, size, normalized] of ATTRIBUTES) {
    if (!source.attributes[name]) continue;
    const data = source.getBuffer(name).data as TypedArray,
      attribute = new BufferAttribute(data, size, normalized);
    geometry.setAttribute(target, attribute);
    attributes.push(attribute);
  }
  const index = new BufferAttribute(source.indexBuffer.data, 1);
  geometry.setIndex(index);
  geometry.boundingSphere = boundingSphere(geometry.attributes.position.array);
  if (fixed) releaseOnUpload(source, [...attributes, index]);
  else
    (geometry.attributes.position as BufferAttribute).usage = DynamicDrawUsage;
  const moving = fixed ? null : source.getBuffer('aPosition');
  return {
    geometry,
    glow: !!source.attributes.aGlow,
    moving: moving as ModelGeometry['moving'],
    seen: moving?._updateID ?? 0,
  };
}

export function createGeometries() {
  const cache = new Map<Geometry, ModelGeometry>();
  return {
    count: () => cache.size,
    of(source: Geometry) {
      let entry = cache.get(source);
      if (!entry) {
        entry = build(source);
        cache.set(source, entry);
        source.once('destroy', () => {
          cache.delete(source);
          entry!.geometry.dispose();
        });
      }
      return entry;
    },
    dispose() {
      for (const entry of cache.values()) entry.geometry.dispose();
      cache.clear();
    },
  };
}

export function refreshMoving(entry: ModelGeometry) {
  if (!entry.moving || entry.moving._updateID === entry.seen) return;
  entry.seen = entry.moving._updateID;
  entry.geometry.attributes.position.needsUpdate = true;
}
