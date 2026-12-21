import { afterEach, expect, it } from 'vitest';
import { Geometry } from '../../src/rendering/scene';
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
import {
  shapeDetail,
  withDetail,
} from '../../src/rendering/modular/shape-detail';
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

it.each(['building', 'vehicle', 'wire', 'town'] as const)(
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

it('schaltet auch nach spätem Einbau in beiden Zeichenpfaden zurück auf alle Originalindizes', () => {
  const { index, detail } = modelArrays(sleepers(), []);
  setModelScale(3);
  const source = registerDetail(
      new Geometry({ indexBuffer: modelIndex(index, detail) }),
      detail,
    ),
    direct = new BufferGeometry(),
    geometry = new BufferGeometry();
  bindDetail(source, direct);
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
      expect(direct.drawRange).toEqual({ start, count });
    }
    expect(source.indexBuffer.data.slice(0, index.length)).toEqual(index);
  } finally {
    geometry.dispose();
    source.destroy();
    direct.dispose();
  }
});

it('stuft schmale Flächen nach ihrer Fläche ab und behält Dachdeckung und feste Detailstufen', () => {
  const face = {
    kind: 'surface' as const,
    color: 0,
    points: [point(), point(2, 0, 0), point(2, 0, 0.005), point(0, 0, 0.005)],
  };
  expect(withDetail('wire', () => shapeDetail(face))).toBe(2);
  expect(withDetail('town', () => shapeDetail(face))).toBe(2);
  expect(
    withDetail('town', () => shapeDetail({ ...face, material: 'hutRoof' })),
  ).toBe(0);
  expect(withDetail('wire', () => shapeDetail({ ...face, detail: 0 }))).toBe(0);
});
