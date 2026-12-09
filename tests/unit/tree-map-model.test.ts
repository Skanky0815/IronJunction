import { describe, expect, it } from 'vitest';
import {
  placedTreeMap,
  treeMapParts,
} from '../../src/rendering/tree-map-model';
import { tubeSides } from '../../src/rendering/modular/mesh';
import type { TreeStudySpecies } from '../../src/rendering/tree-study-model';
import { scaleBucket } from '../../src/rendering/world-view-model-trees';

const SPECIES: TreeStudySpecies[] = [
  'oak',
  'maple',
  'beech',
  'birch',
  'spruce',
];

function triangles(species: TreeStudySpecies) {
  return treeMapParts(species)
    .flatMap((p) => p.shapes)
    .reduce(
      (sum, s) =>
        sum +
        (s.kind === 'tube'
          ? tubeSides(s.radius) * 2
          : s.kind === 'box'
            ? 12
            : s.points.length - 2),
      0,
    );
}

describe('Bäume als 3D-Modell für die Karte', () => {
  it('stays within a lean triangle budget for every species', () => {
    for (const species of SPECIES)
      expect(triangles(species)).toBeLessThan(1100);
  });

  it('cuts every leaf cluster out of its foliage texture with full texture coordinates', () => {
    for (const species of SPECIES) {
      const leaves = treeMapParts(species)
        .find((p) => p.id === 'foliage')!
        .shapes.filter((s) => s.kind === 'surface');
      expect(leaves.length).toBeGreaterThan(40);
      for (const leaf of leaves) {
        expect(leaf.material).toBe('foliage');
        expect(leaf.uv).toEqual([
          [0, 0],
          [1, 0],
          [1, 1],
          [0, 1],
        ]);
      }
    }
  });

  it('scales the whole tree around its foot and groups scales into few steps', () => {
    const top = (scale: number) =>
      Math.max(
        ...placedTreeMap(0, 'oak', scale).flatMap((p) =>
          p.shapes
            .flatMap((s) => (s.kind === 'surface' ? s.points : []))
            .map((q) => q.z + p.position.z),
        ),
      );
    expect(top(1.2) / top(1)).toBeCloseTo(1.2, 5);
    expect(scaleBucket(1.14)).toBeCloseTo(1.1, 9);
    expect(new Set([0.76, 0.78, 0.81, 0.86, 0.88].map(scaleBucket)).size).toBe(
      2,
    );
  });
});
