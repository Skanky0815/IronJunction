import { describe, expect, it } from 'vitest';
import type { GpuFace } from '../../src/rendering/gpu/gpu-faces';
import { MODEL_TILE, tileFaces } from '../../src/rendering/gpu/gpu-tiles';
import {
  blockIndex,
  blockSphere,
  reliefBlocks,
  RELIEF_BLOCK,
} from '../../src/rendering/three/three-receivers';

describe('tiles of map-wide models', () => {
  const face = (x: number, y: number) =>
    ({ points: [{ x, y, z: 0 }] }) as unknown as GpuFace;

  it('keeps a building or vehicle in one mesh', () => {
    const faces = [face(0, 0), face(60, 20), face(-80, 120)];
    expect(tileFaces(faces)).toEqual([faces]);
    expect(tileFaces([])).toEqual([[]]);
  });

  it('splits a model that spans the map by ground tile in face order', () => {
    const faces = [
        face(10, 10),
        face(MODEL_TILE * 3 + 5, 10),
        face(20, 30),
        face(MODEL_TILE * 3 + 9, 40),
        face(-5, 10),
      ],
      tiles = tileFaces(faces);
    expect(tiles).toEqual([
      [faces[0], faces[2]],
      [faces[1], faces[3]],
      [faces[4]],
    ]);
  });
});

describe('shadow receiver blocks of the terrain relief', () => {
  const columns = RELIEF_BLOCK * 2 + 40,
    rows = RELIEF_BLOCK + 3,
    blocks = reliefBlocks(columns, rows);

  it('covers every grid cell exactly once', () => {
    const cells = blocks.reduce(
      (sum, b) => sum + (b.right - b.left) * (b.bottom - b.top),
      0,
    );
    expect(blocks).toHaveLength(6);
    expect(cells).toBe((columns - 1) * (rows - 1));
    expect(Math.max(...blocks.map((b) => b.right))).toBe(columns - 1);
    expect(Math.max(...blocks.map((b) => b.bottom))).toBe(rows - 1);
  });

  it('triangulates a block like the terrain mesh and bounds its heights', () => {
    const small = { left: 1, right: 3, top: 2, bottom: 3 },
      index = blockIndex(10, small);
    expect([...index]).toEqual([
      21, 22, 32, 21, 32, 31, 22, 23, 33, 22, 33, 32,
    ]);
    const position = new Float32Array(10 * 4 * 3);
    for (let j = 0; j < 4; j++)
      for (let i = 0; i < 10; i++)
        position.set(
          [i * 0.5, j * 0.5, i === 2 && j === 3 ? 8 : 0],
          (j * 10 + i) * 3,
        );
    const sphere = blockSphere(position, 10, small);
    expect(sphere.center.toArray()).toEqual([1, 1.25, 4]);
    expect(sphere.radius).toBeCloseTo(Math.hypot(1, 0.5, 8) / 2, 9);
  });
});
