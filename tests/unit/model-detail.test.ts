import { afterEach, expect, it } from 'vitest';
import { Geometry } from 'pixi.js';
import { BufferGeometry } from 'three';
import { modelArrays } from '../../src/rendering/gpu/gpu-faces';
import {
  bindDetail,
  modelIndex,
  registerDetail,
  setModelScale,
} from '../../src/rendering/gpu/model-detail';
import { packModel, modelBuffers } from '../../src/rendering/gpu/packed-model';
import { point } from '../../src/rendering/modular/assembly';
import { assemblyFaces } from '../../src/rendering/modular/mesh';
import { withDetail } from '../../src/rendering/modular/shape-detail';
import { box } from '../../src/rendering/platform-primitives';
import { sleeperShapes } from '../../src/rendering/tracks/track3d/track3d-sleepers';

afterEach(() => setModelScale(16));

const part = { id: 'detail', origin: point(), position: point(), angle: 0 };
const sleepers = () =>
  assemblyFaces([{ ...part, shapes: sleeperShapes(-1.3, 1.3, [-0.72, 0.72]) }]);

it('überträgt Schwellen mit unveränderter Nahansicht und reduzierten Indexbereichen', () => {
  const faces = sleepers();
  const full = modelArrays(
    faces.map((f) => ({ ...f, detail: 0 })),
    [],
  );
  const layers = packModel(faces, { textures: [], split: true });
  const [layer] = structuredClone(layers, { transfer: modelBuffers(layers) });
  expect(layers[0].arrays.detail!.reduced.byteLength).toBe(0);
  expect(layer.arrays.index).toEqual(full.index);
  expect(layer.arrays.detail!.far).toBe(6);
  expect(layer.arrays.detail!.reduced).toHaveLength(18);
  expect(layer.arrays.index).toHaveLength(42);
});

it.each(['building', 'vehicle', 'wire'] as const)(
  'stuft bei %s ganze Körper ab und erhält Lichtflächen',
  (kind) => {
    const parts = [
      { ...part, shapes: [box(0, 0, 0, 0.02, 0.02, 0.02, 0x444444)] },
    ];
    const faces = withDetail(kind, () => assemblyFaces(parts));
    expect(faces.every((f) => f.detail === 2)).toBe(true);
    expect(modelArrays(faces, []).detail!.reduced).toHaveLength(0);
    expect(
      modelArrays(
        faces.map((f) => ({ ...f, alpha: 0.5 })),
        [],
      ).detail,
    ).toBeUndefined();
    expect(modelArrays(faces, [], true).detail).toBeUndefined();
    expect(modelArrays(assemblyFaces(parts), []).detail).toBeUndefined();
  },
);

it('schaltet auch nach spätem Einbau in beiden Renderern zurück auf alle Originalindizes', () => {
  const { index, detail } = modelArrays(sleepers(), []);
  setModelScale(3);
  const make = (three: boolean) =>
    registerDetail(
      new Geometry({ indexBuffer: modelIndex(index, detail, three) }),
      detail,
      three,
    );
  const source = make(true),
    pixi = make(false),
    geometry = new BufferGeometry();
  bindDetail(source, geometry);
  try {
    for (const [scale, count] of [
      [3, 6],
      [6, 18],
      [16, 42],
      [8, 18],
      [2, 6],
      [48, 42],
    ]) {
      setModelScale(scale);
      const start = count === 42 ? 0 : 42;
      expect(geometry.drawRange).toEqual({ start, count });
      expect(pixi.indexCount).toBe(count);
      expect(pixi.indexBuffer.data.slice(0, count)).toEqual(
        source.indexBuffer.data.slice(start, start + count),
      );
    }
    expect(pixi.indexBuffer.data).toEqual(index);
  } finally {
    geometry.dispose();
    source.destroy();
    pixi.destroy();
  }
});
