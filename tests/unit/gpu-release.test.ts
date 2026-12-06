import { describe, expect, it } from 'vitest';
import { Geometry } from 'pixi.js';
import {
  keepVertexData,
  pendingReleases,
  releaseAfterUpload,
  releaseUploaded,
} from '../../src/rendering/gpu/gpu-release';

const RENDERER = 7;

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
  for (const buffer of geometry.buffers)
    buffer._gpuData[RENDERER] = {
      updateID: buffer._updateID,
    } as never;
}

describe('gpu vertex release', () => {
  it('keeps vertex data until every vertex buffer is uploaded', () => {
    const geometry = releaseAfterUpload(quad());
    releaseUploaded(RENDERER);
    expect(geometry.getBuffer('aPosition').data).toHaveLength(12);
    upload(geometry);
    releaseUploaded(RENDERER);
    expect(geometry.getBuffer('aPosition').data).toBeNull();
    expect(geometry.getBuffer('aPosition').autoGarbageCollect).toBe(false);
    expect(geometry.indexBuffer.data).toHaveLength(6);
    expect(geometry.bounds.maxX).toBe(quad().bounds.maxX);
  });

  it('leaves geometry alone that animates its own vertices', () => {
    const geometry = releaseAfterUpload(quad());
    keepVertexData(geometry);
    upload(geometry);
    releaseUploaded(RENDERER);
    expect(geometry.getBuffer('aPosition').data).toHaveLength(12);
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
