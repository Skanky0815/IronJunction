import { expect, it, vi } from 'vitest';
import { buildJob } from '../../src/rendering/build-job';
import { packModel, modelBuffers } from '../../src/rendering/gpu/packed-model';
import { point } from '../../src/rendering/modular/assembly';
import { assemblyFaces } from '../../src/rendering/modular/mesh';
import { surface } from '../../src/rendering/platform-primitives';

it('trennt die Startmeldung vom Ergebnis und beendet den Worker', async () => {
  const worker = {
    postMessage: vi.fn(),
    terminate: vi.fn(),
    onmessage: vi.fn(),
  };
  const fallback = vi.fn((n: number) => n + 1);
  const job = buildJob(() => worker as unknown as Worker, 5, fallback);
  expect(worker.postMessage).toHaveBeenCalledWith(5);
  worker.onmessage({ data: null });
  await job.started;
  expect(worker.terminate).not.toHaveBeenCalled();
  worker.onmessage({ data: 7 });
  await expect(job.result).resolves.toBe(7);
  expect(worker.terminate).toHaveBeenCalledOnce();
  expect(fallback).not.toHaveBeenCalled();
});

it('baut auch ohne Worker auf und gibt die Startmeldung frei', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  try {
    const job = buildJob(
      () => {
        throw Error('offline');
      },
      5,
      (n) => n + 1,
    );
    await job.started;
    await expect(job.result).resolves.toBe(6);
  } finally {
    warn.mockRestore();
  }
});

it('überträgt die Modellpuffer mit Materialbelegung und Kachelgrenzen', () => {
  const faces = assemblyFaces(
    [0, 500].map((x) => ({
      id: String(x),
      origin: point(),
      position: point(x),
      angle: 0,
      shapes: [
        surface([point(), point(1), point(1, 1)], 0x888888, 'platformIron'),
      ],
    })),
  );
  const layers = packModel(faces, { textures: ['platformIron'], split: true });
  expect(layers).toHaveLength(2);
  expect(packModel(faces, { textures: [], split: false })).toHaveLength(1);
  const clone = structuredClone(layers, { transfer: modelBuffers(layers) });
  expect(layers[0].arrays.position.byteLength).toBe(0);
  expect(
    clone.map((layer) => layer.arrays.position[0]).sort((a, b) => a - b),
  ).toEqual([0, 500]);
  for (const layer of clone) {
    expect(layer.slots).toEqual(['platformIron']);
    expect([...layer.arrays.index]).toEqual([0, 1, 2]);
  }
});
