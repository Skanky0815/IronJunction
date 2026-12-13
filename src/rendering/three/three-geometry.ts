import {
  BufferAttribute,
  BufferGeometry,
  DynamicDrawUsage,
  Sphere,
  Vector3,
} from 'three';
import type { TypedArray } from 'three';
import type { Buffer, Geometry } from 'pixi.js';
import { bindDetail } from '../gpu/model-detail';
import { releasable, releaseNow } from '../gpu/gpu-release';
import { glowPanes } from '../lights/glow-panes';
import { geometryKey } from './geometry-key';
import { SAMPLERS } from '../gpu/gpu-shader';

type Spec = [target: string, source: string, size: number, normalized: boolean];
const ATTRIBUTES: Spec[] = [
  ['position', 'aPosition', 3, false],
  ['normal', 'aNormal', 4, true],
  ['aColor', 'aColor', 4, true],
  ['uv', 'aUv', 2, false],
  ['aMaterial', 'aMaterial', 4, false],
  ['aOverlay', 'aOverlay', 4, true],
  ['aGlow', 'aGlow', 4, false],
  ['aBone', 'aBone', 1, false],
  ['aGlyph', 'aGlyph', 4, false],
];

export type ModelGeometry = {
  geometry: BufferGeometry;
  glow: boolean;
  panes: Float32Array | null;
  letters: boolean;
  cut: boolean;
  moving: (Buffer & { _updateID: number }) | null;
  seen: number;
  uploaded: boolean;
  sources: Set<Geometry>;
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

function watchUpload(entry: ModelGeometry, attributes: BufferAttribute[]) {
  const fixed = !entry.moving,
    waiting = new Set(attributes);
  for (const attribute of attributes)
    attribute.onUpload(function (this: BufferAttribute) {
      if (fixed) (this as { array: TypedArray | null }).array = null;
      if (!waiting.delete(this) || waiting.size) return;
      entry.uploaded = true;
      if (fixed) entry.sources.forEach(releaseNow);
    });
}

function panesOf({ attributes, index }: BufferGeometry) {
  if (!attributes.aGlow || !index) return null;
  return glowPanes(
    attributes.position.array,
    attributes.normal.array,
    attributes.aGlow.array,
    index.array,
  );
}

function hasCutout({ attributes }: BufferGeometry) {
  const material = attributes.aMaterial?.array;
  if (!material) return false;
  for (let i = 0; i < material.length; i += 4)
    if (material[i] > SAMPLERS + 0.25) return true;
  return false;
}

function copyAttributes(source: Geometry, geometry: BufferGeometry) {
  const attributes: BufferAttribute[] = [];
  for (const [target, name, size, normalized] of ATTRIBUTES) {
    if (!source.attributes[name]) continue;
    const data = source.getBuffer(name).data as TypedArray,
      attribute = new BufferAttribute(data, size, normalized);
    geometry.setAttribute(target, attribute);
    attributes.push(attribute);
  }
  return attributes;
}

function build(source: Geometry): ModelGeometry {
  const geometry = new BufferGeometry(),
    attributes = copyAttributes(source, geometry),
    fixed = releasable(source);
  const index = new BufferAttribute(source.indexBuffer.data, 1);
  geometry.setIndex(index);
  bindDetail(source, geometry);
  geometry.boundingSphere = boundingSphere(geometry.attributes.position.array);
  if (!fixed)
    (geometry.attributes.position as BufferAttribute).usage = DynamicDrawUsage;
  const moving = fixed ? null : source.getBuffer('aPosition');
  const entry = {
    geometry,
    glow: !!source.attributes.aGlow,
    panes: panesOf(geometry),
    letters: !!source.attributes.aGlyph,
    cut: hasCutout(geometry),
    moving: moving as ModelGeometry['moving'],
    seen: moving?._updateID ?? 0,
    uploaded: false,
    sources: new Set([source]),
  };
  watchUpload(entry, [...attributes, index]);
  return entry;
}

function share(shared: Map<string, ModelGeometry>, source: Geometry) {
  const key = releasable(source) ? geometryKey(source) : null,
    known = key ? shared.get(key) : undefined,
    entry = known ?? build(source);
  if (key && !known) shared.set(key, entry);
  entry.sources.add(source);
  if (known?.uploaded) releaseNow(source);
  return { key, entry };
}

export function createGeometries() {
  const cache = new Map<Geometry, ModelGeometry>(),
    shared = new Map<string, ModelGeometry>();
  const adopt = (source: Geometry) => {
    const { key, entry } = share(shared, source);
    cache.set(source, entry);
    source.once('destroy', () => {
      cache.delete(source);
      entry.sources.delete(source);
      if (entry.sources.size) return;
      if (key) shared.delete(key);
      entry.geometry.dispose();
    });
    return entry;
  };
  return {
    count: () => new Set(cache.values()).size,
    of: (source: Geometry) => cache.get(source) ?? adopt(source),
    dispose() {
      for (const entry of cache.values()) entry.geometry.dispose();
      cache.clear();
      shared.clear();
    },
  };
}

export function refreshMoving(entry: ModelGeometry) {
  if (!entry.moving || entry.moving._updateID === entry.seen) return false;
  entry.seen = entry.moving._updateID;
  entry.geometry.attributes.position.needsUpdate = true;
  return true;
}
