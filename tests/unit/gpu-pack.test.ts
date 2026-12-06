import { expect, it } from 'vitest';
import { packNormals, packUnit } from '../../src/rendering/gpu/gpu-pack';

it('packs normals into signed bytes with a padding lane per vertex', () => {
  const packed = packNormals([0, 0, 1, -0.6, 0.8, 0]);
  expect(packed).toBeInstanceOf(Int8Array);
  expect([...packed]).toEqual([0, 0, 127, 0, -76, 102, 0, 0]);
});

it('packs colors and overlays into unsigned bytes without losing 8-bit hues', () => {
  const color = [0x5d, 0x66, 0x55].map((c) => c / 255);
  expect([...packUnit(color, 3)]).toEqual([0x5d, 0x66, 0x55, 0]);
  expect([...packUnit([1, 0.5, 0, 0.62], 4)]).toEqual([255, 128, 0, 158]);
});
