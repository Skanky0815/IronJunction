import { expect, it } from 'vitest';
import { bay349Wagon, levels } from '../../src/test-levels/levels/bay349';
import {
  flatWagonAnchors,
  placedFlatWagon,
} from '../../src/rendering/flat-wagon-model';
import { flatWagonLoad } from '../../src/rendering/flat-wagon-vehicle';
import {
  shunterWagon,
  mountAlong,
} from '../../src/simulation/shunter-uncoupling';
import { shunterAnchor } from '../../src/rendering/shunter-anchors';
import { trainBrakemen } from '../../src/simulation/train-brakemen';

it.each([1, -1] as const)(
  'uses the leading step of Blatt 349 at end %i',
  (end) => {
    const state = levels()[end === 1 ? 0 : 1].build(),
      c = state.consists[0];
    expect(c.target).not.toBeNull();
    const m = shunterWagon(state, c)!;
    expect(m).toMatchObject({ id: 'bay349-0', end });
    const v = state.vehicles[m.id];
    const pos = shunterAnchor(v, end)!;
    expect(pos.x).toBeCloseTo(end * 5.382);
    expect(pos.z).toBeCloseTo(0.6);
    expect(mountAlong(state, c.vehicleIds, m)).toBeCloseTo(0.33);
    expect(trainBrakemen(state, c)).toEqual([]);
  },
);
it('locates the two wheelsets, buffers and timber deck of Blatt 349', () => {
  const a = flatWagonAnchors('bay349');
  for (const end of [-1, 1]) {
    expect(a['buffer:' + end + ':1'].x).toBeCloseTo(end * 5.712);
    expect(a['couplingTrigger:' + end].x).toBeCloseTo(end * 5.712);
    expect(a['axle:' + end].x).toBe(end * 3);
    expect(a['load:' + end].z).toBe(1.3);
  }
  const parts = placedFlatWagon('bay349', 'empty');
  expect(
    parts.filter((p) => p.id.startsWith('flat:wheel-spokes:')),
  ).toHaveLength(4);
  expect(
    parts.filter((p) => p.id.startsWith('flat:bay349:stake:')),
  ).toHaveLength(10);
  expect(
    parts.filter((p) => p.id.startsWith('flat:bay349:end-stake:')),
  ).toHaveLength(4);
  expect(new Set(parts.map((p) => p.id)).size).toBe(parts.length);
});
it.each(['boards', 'logs'])('updates the %s load on Blatt 349', (mode) => {
  const v = bay349Wagon(mode);
  expect(v.load).toBe(14);
  expect(flatWagonLoad(v)).toBe(mode);
  expect(flatWagonLoad({ ...v, load: 7 })).toBe(mode + '-low');
  expect(flatWagonLoad({ ...v, load: 0 })).toBe('empty');
});
