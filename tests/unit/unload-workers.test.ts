import { describe, expect, it } from 'vitest';
import { vehiclePoses } from '../../src/simulation/track';
import { loadingZone } from '../../src/simulation/loading-zones';
import { sample } from '../../src/simulation/geometry';
import {
  unloadingOrders,
  workerSpot,
} from '../../src/rendering/world-view-unload-workers';
import { level as reuse } from '../../src/test-levels/levels/wagen-folgeauftrag';
import { level as coal } from '../../src/test-levels/levels/bw-kohleanlieferung';
import { level as ramp } from '../../src/test-levels/levels/e2e-pwpost-rampe';
import { GOODS_SHED } from '../../src/rendering/village-goods-shed';

function spots(build: () => ReturnType<typeof reuse.build>, shed = true) {
  const s = build(),
    poses = vehiclePoses(s);
  return unloadingOrders(s).map((o) => {
    const pose = poses.find((p) => p.id === o.vehicleId)!,
      spot = workerSpot(s, o, pose, shed)!,
      q = sample(s.network.edges[o.site].geometry, pose.distance),
      across = Math.cos(spot.yaw - q.angle);
    return { o, spot, across, side: loadingZone(s.network, o.site).side };
  });
}

describe('Arbeiter an entladenden Wagen', () => {
  it('turns the gang toward the loading side of the wagon', () => {
    for (const build of [reuse.build, coal.build]) {
      const found = spots(build);
      expect(found.length).toBeGreaterThan(0);
      for (const { across, side } of found) expect(across).toBeCloseTo(side, 6);
    }
  });

  it('carries a shovel at the coal and stands on the goods shed ramp', () => {
    expect(spots(coal.build)[0].spot.role).toBe('fireman');
    expect(spots(reuse.build)[0].spot.role).toBe('brakeman');
    expect(spots(coal.build)[0].spot.goods).toBe('coal');
    const onRamp = spots(ramp.build)[0].spot;
    expect(onRamp.goods).toBe('parcels');
    expect(onRamp.z).toBe(GOODS_SHED.floor);
    expect(spots(ramp.build, false)[0].spot.z).toBeLessThan(GOODS_SHED.floor);
  });
});

it('grows ramp stock during unloading and depletes it during loading', () => {
  const s = ramp.build();
  const order = unloadingOrders(s)[0];
  const pose = vehiclePoses(s).find((p) => p.id === order.vehicleId)!;
  const stock = (operation: 'load' | 'unload') =>
    [11, 9, 7, 5, 3, 1].map(
      (remaining) =>
        workerSpot(s, { ...order, operation, duration: 12, remaining }, pose)!
          .fill * 6,
    );
  expect(stock('unload')).toEqual([1, 2, 3, 4, 5, 6]);
  expect(stock('load')).toEqual([6, 5, 4, 3, 2, 1]);
});
