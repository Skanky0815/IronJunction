import { expect, it } from 'vitest';
import {
  flatWagonAnchors,
  placedFlatWagon,
} from '../../src/rendering/flat-wagon-model';
import { bay358Wagon } from '../../src/test-levels/levels/bay358';
import { flatWagonLoad } from '../../src/rendering/flat-wagon-vehicle';
import {
  captionRows,
  flatPlates,
} from '../../src/rendering/goods-wagon-plates';

it('places three axles, eight stakes and six rolling wheels on Blatt 358 I', () => {
  const a = flatWagonAnchors('bay358');
  expect(a['buffer:1:1'].x - a['buffer:-1:1'].x).toBeCloseTo(11.224);
  expect([-1, 0, 1].map((e) => a['axle:' + e].x)).toEqual([-3.5, 0, 3.5]);
  const parts = placedFlatWagon('bay358', 'empty');
  expect(
    parts.filter((p) => p.id.startsWith('flat:bay358:stake:')),
  ).toHaveLength(8);
  expect(
    parts.filter((p) => p.id.startsWith('flat:wheel-spokes:')),
  ).toHaveLength(6);
  expect(new Set(parts.map((p) => p.id)).size).toBe(parts.length);
});
it.each(['empty', 'boards', 'logs'])(
  'keeps the %s preview numbered within the low sides',
  (mode) => {
    const v = bay358Wagon(mode, 2);
    expect(flatWagonLoad(v)).toBe(mode);
    const rows = flatPlates('bay358', v.administration, v.number).flatMap(
      captionRows,
    );
    expect(rows.map((r) => r.text)).toContain('Au 78 403');
    for (const row of rows) {
      expect(row.z - row.size / 2).toBeGreaterThan(1.231);
      expect(row.z + row.size / 2).toBeLessThan(1.521);
    }
  },
);

import { shunterAnchor } from '../../src/rendering/shunter-anchors';
import { SHUNTER_PLATFORMS } from '../../src/shared/shunter-platforms';
import { wagonStepAnchor } from '../../src/rendering/goods-wagon-steps';
import { wagonClass } from '../../src/simulation/wagon-classes';
it('mounts the shunter on either end step and changes the timber stack with its load', () => {
  const v = bay358Wagon('logs');
  expect(SHUNTER_PLATFORMS.has(wagonClass(v.model)!.key)).toBe(true);
  for (const end of [-1, 1] as const) {
    expect(shunterAnchor(v, end)).toEqual(
      wagonStepAnchor(end, end * (v.length / 2 - 0.65)),
    );
  }
  expect(flatWagonLoad({ ...v, load: 7 })).toBe('logs-low');
  expect(flatWagonLoad({ ...bay358Wagon('boards'), load: 7 })).toBe(
    'boards-low',
  );
});
import { level } from '../../src/test-levels/levels/bay358';
import { shunterWagon } from '../../src/simulation/shunter-uncoupling';
it('mounts the shunter on the leading platform wagon when pushed by the D XI', () => {
  const s = level.build(),
    c = s.consists[0];
  expect(c.target).not.toBeNull();
  for (const facing of [1, -1] as const) {
    s.vehicles[c.vehicleIds[0]].facing = facing;
    expect(shunterWagon(s, c)).toMatchObject({
      id: c.vehicleIds[0],
      end: facing,
    });
  }
});
