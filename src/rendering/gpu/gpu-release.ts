import { trackGeometry } from './gpu-memory';
import type { Buffer, Geometry } from 'pixi.js';

type Uploadable = Buffer & {
  _updateID: number;
  _gpuData: Record<number, { updateID?: number } | null | undefined>;
};

const pending = new Set<Geometry>();
const EMPTY_16 = new Uint16Array(0);
const EMPTY_32 = new Uint32Array(0);

export function releaseAfterUpload(geometry: Geometry, kind = 'model') {
  trackGeometry(geometry, kind);
  pending.add(geometry);
  geometry.once('destroy', () => {
    pending.delete(geometry);
    for (const buffer of geometry.buffers) buffer.destroy();
  });
  return geometry;
}

export function keepVertexData(geometry: Geometry) {
  pending.delete(geometry);
}

function vertexBuffers(geometry: Geometry) {
  return [
    ...new Set(Object.values(geometry.attributes).map((a) => a.buffer)),
  ] as Uploadable[];
}

const uploaded = (buffer: Uploadable, renderer: number) =>
  buffer._gpuData[renderer]?.updateID === buffer._updateID;

function dropData(buffer: Uploadable) {
  buffer.autoGarbageCollect = false;
  Reflect.set(buffer, '_data', null);
}

export function releaseUploaded(renderer: number) {
  for (const geometry of pending) {
    const buffers = vertexBuffers(geometry);
    if (!geometry.buffers.every((b) => uploaded(b as Uploadable, renderer)))
      continue;
    void geometry.bounds;
    buffers.forEach(dropData);
    releaseIndices(geometry);
    pending.delete(geometry);
  }
}

export const pendingReleases = () => pending.size;

function releaseIndices(geometry: Geometry) {
  const buffer = geometry.indexBuffer;
  if (!buffer) return;
  geometry.indexCount ||= buffer.data.length;
  buffer.autoGarbageCollect = false;
  Reflect.set(
    buffer,
    '_data',
    buffer.data.BYTES_PER_ELEMENT === 2 ? EMPTY_16 : EMPTY_32,
  );
}

export const releasable = (geometry: Geometry) => pending.has(geometry);

export function releaseNow(geometry: Geometry) {
  if (!pending.has(geometry)) return;
  void geometry.bounds;
  vertexBuffers(geometry).forEach(dropData);
  releaseIndices(geometry);
  pending.delete(geometry);
}
