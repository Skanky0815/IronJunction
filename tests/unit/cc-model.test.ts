import { describe, it, expect } from 'vitest';
import { ccCells, CC } from '../../src/rendering/cc-spec';
import { placedCcParts } from '../../src/rendering/cc-model';
import { assemblyAnchor } from '../../src/rendering/modular/assembly';

describe('Vierachsiger Abteilwagen', () => {
  it.each([
    ['cc', CC.axleBase],
    ['bb18', 2.15],
    ['cc18', 2.15],
  ] as const)(
    'lagert beide Drehgestelle von %s separat ohne den Wagenkasten zu bewegen',
    (key, baseLength) => {
      const base = placedCcParts(key),
        turned = placedCcParts(key, 0, {
          'ccBogie:front': 0.2,
          'ccBogie:rear': -0.1,
        });
      expect(turned.find((p) => p.id === 'cc:frame')).toEqual(
        base.find((p) => p.id === 'cc:frame'),
      );
      for (const [id, yaw] of [
        ['front', 0.2],
        ['rear', -0.1],
      ] as const) {
        const root = 'cc:bogie:' + id;
        expect(turned.find((p) => p.id === root)!.angle).toBe(yaw);
        expect(assemblyAnchor(turned, root, 'pivot')).toEqual(
          assemblyAnchor(base, root, 'pivot'),
        );
        const a = assemblyAnchor(turned, root + ':axle:0', 'center')!,
          b = assemblyAnchor(turned, root + ':axle:1', 'center')!;
        expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeCloseTo(baseLength);
      }
    },
  );
  it('behält beim Drehen des Wagens vier Radsätze und alle Bauteile', () => {
    const parts = placedCcParts('abcc', Math.PI);
    expect(new Set(parts.map((p) => p.id)).size).toBe(parts.length);
    expect(parts.filter((p) => p.id.includes(':axle:'))).toHaveLength(4);
    expect(assemblyAnchor(parts, 'cc:bogie:front', 'pivot')!.x).toBeCloseTo(
      -CC.pivot,
    );
    expect(assemblyAnchor(parts, 'cc', 'couplingTrigger:1')!.x).toBeCloseTo(
      -CC.length / 2,
    );
  });
  it('übernimmt das CC-Raster als unabhängige ABC4-Umbaugrundlage', () => {
    const cc = ccCells('cc');
    expect(cc).toHaveLength(11);
    for (const cell of cc)
      expect(cell.width).toBeCloseTo((16.24 - 2 * 0.275 - 1.26) / 10);
    expect(cc.filter((c) => c.abort).map((c) => c.index)).toEqual([2, 8]);
    expect(cc[0].x - 0.63 + 8.525).toBeCloseTo(0.275);
    expect(7.715 - cc.at(-1)!.x - 0.63).toBeCloseTo(0.275);
    const mixed = ccCells('abcc');
    expect(mixed.reduce((sum, c) => sum + c.width, 0)).toBeCloseTo(
      cc.reduce((sum, c) => sum + c.width, 0),
    );
    expect(mixed[0].x).toBeCloseTo(cc[0].x);
    expect(mixed.at(-1)!.x).toBeCloseTo(cc.at(-1)!.x);
    for (const [door, abort] of [
      [0, 1],
      [2, 1],
      [9, 10],
      [11, 10],
    ])
      expect(
        Math.abs(mixed[door].x - mixed[abort].x) - 0.34 - 0.24,
      ).toBeCloseTo(0.22);
    expect(mixed.filter((c) => c.class === '1').map((c) => c.index)).toEqual([
      5,
    ]);
    expect(mixed.filter((c) => c.abort).map((c) => c.index)).toEqual([
      1, 4, 7, 10,
    ]);
    for (const index of [3, 5, 6, 8]) {
      expect(mixed[index].windowLeft).toBe(true);
      expect(mixed[index].windowRight).toBe(true);
    }
    expect(mixed[4].color).toBe(mixed[3].color);
    expect(mixed).not.toBe(cc);
  });
});
