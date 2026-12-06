import type { Buffer, Geometry } from 'pixi.js';

type Uploadable = Buffer & {
  _updateID: number;
  _gpuData: Record<number, { updateID?: number } | null | undefined>;
};

const pending = new Set<Geometry>();

export function releaseAfterUpload(geometry: Geometry) {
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
    if (!buffers.every((b) => uploaded(b, renderer))) continue;
    void geometry.bounds;
    buffers.forEach(dropData);
    pending.delete(geometry);
  }
}

export const pendingReleases = () => pending.size;
