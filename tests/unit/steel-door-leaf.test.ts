import { expect, it } from 'vitest';
import type { Part } from '../../src/rendering/modular/assembly';
import { omkDoors } from '../../src/rendering/omk-doors';
import { ommkDoors } from '../../src/rendering/ommk-doors';

it.each([
  { type: 'Omk', doors: omkDoors, height: 0.91 },
  {
    type: 'Ommk',
    doors: (open: number) => ommkDoors('normalCab', open),
    height: 1.55,
  },
])(
  '$type keeps four outward facets and the handle on each swinging leaf',
  ({ doors, height }) => {
    const closed: Part[] = doors(0),
      open = doors(1);
    expect(closed).toHaveLength(4);
    for (const leaf of closed) {
      const moving = open.find((p) => p.id === leaf.id)!;
      expect(moving.origin).toEqual(leaf.origin);
      expect(moving.yaw).not.toBe(leaf.yaw);
      expect(moving.shapes).toEqual(leaf.shapes);
      const facets = leaf.shapes.filter((shape) => shape.kind === 'surface');
      expect(facets).toHaveLength(4);
      const side = Math.sign(leaf.origin.y);
      const peak = facets[0].points.find((p) => side * p.y > 0.05)!;
      expect(peak.z).toBeCloseTo(height / 2);
      for (const facet of facets) expect(facet.points).toContainEqual(peak);
      const handle = leaf.anchors!.handle;
      expect(
        leaf.shapes.some(
          (shape) =>
            shape.kind === 'tube' &&
            shape.from.x === handle.x &&
            shape.from.z === handle.z &&
            shape.from.y === handle.y,
        ),
      ).toBe(true);
    }
  },
);
