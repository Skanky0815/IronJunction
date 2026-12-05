import { expect, it } from 'vitest';
import { ccCells, ccDimensions } from '../../src/rendering/cc-spec';
import { placedCcParts } from '../../src/rendering/cc-model';
import { ccDoorDrives } from '../../src/rendering/cc-motion';
import { assemblyAnchor } from '../../src/rendering/modular/assembly';

it('lays out seven AB4 compartments and three separate toilets without window overlap', () => {
  const cells = ccCells('ab4'),
    doors = cells.filter((c) => !c.abort);
  expect(cells.filter((c) => c.abort).map((c) => c.index)).toEqual([1, 4, 7]);
  expect(doors.filter((c) => c.class === '1')).toHaveLength(2);
  expect(doors.filter((c) => c.class === '2')).toHaveLength(5);
  for (const cell of cells) {
    const half = cell.abort ? 0.34 : 0.63;
    expect(cell.x - half).toBeGreaterThan(cell.start);
    expect(cell.x + half).toBeLessThan(cell.start + cell.width);
  }
  expect(
    Object.keys(ccDoorDrives('ab4', { door: 1, doorSide: 1, wheelAngle: 0 })),
  ).toHaveLength(14);
});

it.each([0, Math.PI])(
  'keeps AB4 buffers, bogie centres and axle bases consistent at yaw %s',
  (angle) => {
    const spec = ccDimensions('ab4'),
      parts = placedCcParts('ab4', angle, {
        'ccBogie:front': 0.2,
        'ccBogie:rear': -0.1,
      });
    const a = assemblyAnchor(parts, 'cc', 'couplingTrigger:1')!,
      b = assemblyAnchor(parts, 'cc', 'couplingTrigger:-1')!;
    expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeCloseTo(18.55);
    for (const end of ['front', 'rear']) {
      const root = 'cc:bogie:' + end,
        pivot = assemblyAnchor(parts, root, 'pivot')!,
        ax0 = assemblyAnchor(parts, root + ':axle:0', 'center')!,
        ax1 = assemblyAnchor(parts, root + ':axle:1', 'center')!;
      expect(Math.hypot(pivot.x, pivot.y)).toBeCloseTo(spec.pivot);
      expect(Math.hypot(ax0.x - ax1.x, ax0.y - ax1.y)).toBeCloseTo(2.5);
    }
    expect(parts.filter((p) => p.id.startsWith('cc:door:'))).toHaveLength(14);
  },
);
