import { expect, it } from 'vitest';
import { shovelParts, shovelSite } from '../../src/rendering/bulk-shoveling';
import { unloadingPile } from '../../src/rendering/bulk-unloading';
import { level } from '../../src/test-levels/levels/bw-kohleanlieferung';
import { unloadingOrders } from '../../src/rendering/world-view-unload-workers';

it('keeps the shoveller on the remaining load and returns to the digging pose', () => {
  const s = level.build();
  const v = s.vehicles[unloadingOrders(s)[0].vehicleId];
  const full = shovelSite(v, 1, 0.3)!;
  const half = shovelSite({ ...v, load: v.load / 2 }, 1, 0.3)!;
  expect(half.base.z).toBeLessThan(full.base.z);
  expect(shovelSite({ ...v, load: 0 }, 1, 0.3)).toBeUndefined();
  expect(unloadingPile(full, 1)).toHaveLength(3);
  const pose = (t: number) =>
    shovelParts(full, t).find((p) => p.id.endsWith(':torso'))!.shapes;
  expect(pose(0)).not.toEqual(pose(1.6));
  expect(pose(0)).toEqual(pose(3.2));
});
