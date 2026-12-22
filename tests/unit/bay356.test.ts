import { describe, expect, it } from 'vitest';
import {
  levels as levels351,
  bay351Wagon,
} from '../../src/test-levels/levels/bay351';
import {
  levels as levels356,
  bay356Wagon,
} from '../../src/test-levels/levels/bay356';
import { trainBrakemen } from '../../src/simulation/train-brakemen';
import {
  mountAlong,
  shunterWagon,
} from '../../src/simulation/shunter-uncoupling';
import { shunterAnchor } from '../../src/rendering/shunter-anchors';
import {
  flatWagonAnchors,
  placedFlatWagon,
} from '../../src/rendering/flat-wagon-model';
import { flatWagonLoad } from '../../src/rendering/flat-wagon-vehicle';

describe.each([
  { key: 'bay351', axleBase: 6.5, levels: levels351, wagon: bay351Wagon },
  { key: 'bay356', axleBase: 6.6, levels: levels356, wagon: bay356Wagon },
] as const)('$key', ({ key, axleBase, levels, wagon }) => {
  it('mans the rear brake cab on the D XI train', () => {
    const s = levels()[0].build(),
      c = s.consists[0];
    expect(c.target).not.toBeNull();
    expect(trainBrakemen(s, c).map((m) => m.vehicleId)).toContain(key + '-2');
  });
  it.each([1, -1] as const)(
    'uses the leading step at end %i for riding and walking',
    (end) => {
      const s = levels()[end === 1 ? 1 : 2].build(),
        c = s.consists[0];
      expect(c.target).not.toBeNull();
      const mount = shunterWagon(s, c)!;
      expect(mount).toMatchObject({ id: key + '-0', end });
      const v = s.vehicles[mount.id],
        anchor = shunterAnchor(v, end)!;
      expect(anchor.x).toBeCloseTo(end === 1 ? 5.1 : -5.77);
      expect(mountAlong(s, c.vehicleIds, mount)).toBeCloseTo(
        v.length / 2 - anchor.x * v.facing,
      );
    },
  );
  it('keeps buffers and axles aligned and animates the cab doors and timber loads', () => {
    const a = flatWagonAnchors(key);
    expect(a['buffer:1:1'].x - a['buffer:-1:1'].x).toBeCloseTo(12.2);
    expect(a['axle:1'].x - a['axle:-1'].x).toBeCloseTo(axleBase);
    const parts = placedFlatWagon(key, 'empty');
    expect(
      parts.filter((p) => p.id.startsWith('flat:wheel-spokes:')),
    ).toHaveLength(4);
    const open = placedFlatWagon(key, 'empty', 0, 1);
    for (const side of [-1, 1]) {
      const id = 'flat:cab-door:' + side;
      const angle = (items: typeof parts) =>
        items.find((p) => p.id === id)!.angle;
      expect(Math.abs(angle(open) - angle(parts))).toBeCloseTo(Math.PI / 2);
    }
    for (const mode of ['logs', 'boards']) {
      const v = wagon(mode);
      expect(flatWagonLoad(v)).toBe(mode);
      expect(flatWagonLoad({ ...v, load: 7 })).toBe(mode + '-low');
    }
  });
});
