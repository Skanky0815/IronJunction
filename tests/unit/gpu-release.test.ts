import { describe, expect, it } from 'vitest';
import { Geometry } from '../../src/rendering/scene';
import {
  keepVertexData,
  pendingReleases,
  releaseAfterUpload,
  trackUploads,
} from '../../src/rendering/gpu/gpu-release';

function quad() {
  return new Geometry({
    attributes: {
      aPosition: {
        buffer: new Float32Array([0, 0, 0, 2, 0, 0, 2, 3, 0, 0, 3, 0]),
        format: 'float32x3',
      },
    },
    indexBuffer: new Uint32Array([0, 1, 2, 0, 2, 3]),
  });
}

function upload(geometry: Geometry) {
  geometry.buffers.forEach(trackUploads(geometry));
}

describe('gpu buffer release', () => {
  it('keeps CPU data until every buffer is uploaded', () => {
    const geometry = releaseAfterUpload(quad());
    expect(geometry.getBuffer('aPosition').data).toHaveLength(12);
    upload(geometry);
    expect(geometry.getBuffer('aPosition').data).toBeNull();
    expect(geometry.indexBuffer.data).toHaveLength(0);
    expect(geometry.indexCount).toBe(6);
    expect(geometry.indexBuffer.data.BYTES_PER_ELEMENT).toBe(4);
    expect(geometry.bounds.maxX).toBe(quad().bounds.maxX);
  });

  it('waits for the index upload before releasing vertices', () => {
    const geometry = releaseAfterUpload(quad());
    const received = trackUploads(geometry);
    geometry.buffers
      .filter((b) => b !== geometry.indexBuffer)
      .forEach(received);
    expect(geometry.getBuffer('aPosition').data).toHaveLength(12);
    received(geometry.indexBuffer);
    expect(geometry.indexCount).toBe(6);
  });

  it('preserves a partial draw count and 16-bit index format', () => {
    const geometry = quad();
    geometry.indexBuffer.data = new Uint16Array([0, 1, 2, 0, 2, 3]);
    geometry.indexCount = 3;
    releaseAfterUpload(geometry);
    upload(geometry);
    expect(geometry.indexCount).toBe(3);
    expect(geometry.indexBuffer.data).toHaveLength(0);
    expect(geometry.indexBuffer.data.BYTES_PER_ELEMENT).toBe(2);
  });

  it('leaves geometry alone that animates its own vertices', () => {
    const geometry = releaseAfterUpload(quad());
    keepVertexData(geometry);
    upload(geometry);
    expect(geometry.getBuffer('aPosition').data).toHaveLength(12);
    expect(geometry.indexBuffer.data).toHaveLength(6);
  });

  it('destroys the buffers together with the geometry', () => {
    const geometry = releaseAfterUpload(quad());
    const buffers = [...geometry.buffers];
    const before = pendingReleases();
    geometry.destroy();
    expect(pendingReleases()).toBe(before - 1);
    expect(buffers.every((b) => b.destroyed)).toBe(true);
  });
});
