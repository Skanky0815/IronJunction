import { describe, expect, it } from 'vitest';
import { meshLayers } from '../../src/rendering/gpu/gpu-faces';
import type { GpuFace } from '../../src/rendering/gpu/gpu-faces';
import type { MaterialKind } from '../../src/rendering/modular/assembly';

const face = (material: MaterialKind | undefined, alpha = 1): GpuFace => ({
  points: [
    { x: 0, y: 0, z: 0 },
    { x: 1, y: 0, z: 0 },
    { x: 1, y: 0, z: 1 },
  ],
  normal: { x: 0, y: 1, z: 0 },
  color: 0x808080,
  light: 1,
  alpha,
  material,
  underlay: false,
  depth: 0,
});

describe('glow layers', () => {
  it('keeps glowing glass apart from plain faces', () => {
    const layers = meshLayers([
      face(undefined),
      face('windowGlass'),
      face('litGlass', 0.18),
      face(undefined, 0.5),
    ]);
    expect(layers.map((l) => [l.write, l.glow, l.faces.length])).toEqual([
      [true, false, 1],
      [true, true, 1],
      [false, false, 1],
      [false, true, 1],
    ]);
  });
});
