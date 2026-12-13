import { trackGeometry } from './gpu-memory';
import type { Buffer, Geometry } from '../scene';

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

export function trackUploads(g: Geometry) {
  const waiting = new Set(g.buffers);
  return (buffer: Buffer) => {
    if (waiting.delete(buffer) && !waiting.size) releaseNow(g);
  };
}

export const pendingReleases = () => pending.size;

function releaseIndices(geometry: Geometry) {
  const buffer = geometry.indexBuffer;
  if (!buffer) return;
  geometry.indexCount ||= buffer.data.length;
  buffer.release(buffer.data.BYTES_PER_ELEMENT === 2 ? EMPTY_16 : EMPTY_32);
}

export const releasable = (geometry: Geometry) => pending.has(geometry);

export function releaseNow(geometry: Geometry) {
  if (!pending.has(geometry)) return;
  void geometry.bounds;
  for (const b of geometry.buffers) if (b !== geometry.indexBuffer) b.release();
  releaseIndices(geometry);
  pending.delete(geometry);
}
