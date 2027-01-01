import { expect, it } from 'vitest';
import { prussianKeys } from '../../src/shared/prussian-three-axle';
import { placedExpressCoach } from '../../src/rendering/express-coach-model';
import { expressTrackGangways } from '../../src/rendering/express-coach-track';
import {
  expressAnchors,
  expressSeatSlots,
} from '../../src/rendering/express-coach-anchors';
import { levels } from '../../src/test-levels/levels/pr3i';
import { localConnections } from '../../src/rendering/local-gangway';
import { prPreview } from '../../src/review/pr-local';

for (const level of levels())
  it(level.id + ' joins only facing ends in the same consist', () => {
    const state = level.build();
    const ids = state.consists[0].vehicleIds;
    expect(ids).toEqual(prussianKeys);
    for (const [i, key] of prussianKeys.entries()) {
      const v = state.vehicles[key];
      const links = expressTrackGangways(state, v);
      const parts = placedExpressCoach(key, 0, [0, 0], 0, 1, links);
      for (const end of [-1, 1]) {
        const joined = ids[i - end * v.facing] !== undefined;
        const bridge = parts.find((p) => p.id === 'express:gangway:' + end)!;
        expect(bridge.position.x).toBeCloseTo(
          expressAnchors(key)['gangway:' + end].x,
        );
        expect(bridge.shapes.some((s) => s.kind === 'surface')).toBe(joined);
        if (joined)
          expect(links[end]!.seam.x).toBeCloseTo((end * v.length) / 2);
        else expect(links[end]).toBeUndefined();
      }
    }
  });
it('connects the two-axle platform car and the D3i in both directions', () => {
  const state = levels()[0].build();
  const local = prPreview('prDi86');
  const ids = state.consists[0].vehicleIds;
  ids[ids.length - 1] = local.id;
  state.vehicles[local.id] = local;
  const links = localConnections(state);
  expect(links.get(local.id)?.[local.facing]).toBeDefined();
  expect(links.get('pr2653')?.[-1]).toBeDefined();
});
it('seats fourth class along the walls facing the aisle', () => {
  for (const slot of expressSeatSlots('pr2842')) {
    expect(Math.abs(slot.position.y)).toBeCloseTo(1.1);
    expect(Math.sign(slot.position.y) * Math.sin(slot.angle)).toBeCloseTo(-1);
  }
});
