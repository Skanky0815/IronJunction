import { describe, expect, it } from 'vitest';
import { industryFocusPoint } from '../../src/rendering/industry-focus';
import { industryState, storeState } from '../../src/simulation/economy-state';
import { vehiclePoses } from '../../src/simulation/track';
import { createWorld } from '../../src/simulation/world';
import { industrySounds } from '../../src/ui/sound/industry-hearing';
import { cabEars } from '../../src/ui/sound/sound-ears';

describe('Betriebsgeräusche', () => {
  it.each(['saw', 'mine'] as const)('folgt der Produktion von %s', (id) => {
    const state = createWorld();
    state.paused = false;
    const site = industryState(state, id);
    const at = industryFocusPoint(state.network, id)!;
    const ears = cabEars({ ...at, angle: 0 }, 0);
    site.recipes[0].status = 'active';
    const outside = industrySounds(state, ears, [], null);
    expect(outside.map((s) => s.name)).toEqual([id]);
    const office = industrySounds(state, null, [], id);
    expect(office.find((s) => s.name === id)!.cutoff).toBeLessThan(
      outside[0].cutoff,
    );
    site.recipes[0].status = 'full';
    expect(industrySounds(state, ears, [], null)).toEqual([]);
    expect(industrySounds(state, null, [], id).map((s) => s.name)).toEqual([
      'clock',
    ]);
    state.paused = true;
    expect(industrySounds(state, ears, [], id)).toEqual([]);
  });

  it('lässt nur bei tatsächlicher Beladung Schotter rieseln', () => {
    const s = createWorld();
    s.paused = false;
    s.time = 11 * 3600;
    const poses = vehiclePoses(s);
    const wagon = poses.find((p) => !p.offstage)!;
    const ears = cabEars(wagon, 0);
    s.orders = [
      {
        id: 'probe',
        vehicleId: wagon.id,
        transportId: 'probe',
        from: 'mine',
        to: 'westhafen',
        site: 'mine',
        operation: 'load',
        commodity: 'Schotter',
        amount: 5,
        duration: 100,
        remaining: 90,
        phase: 'working',
      },
    ];
    const pouring = () =>
      industrySounds(s, ears, poses, null).some((x) => x.name === 'gravel');
    const stock = storeState(s, 'mine', 'Schotter')!;
    stock.amount = 5;
    expect(pouring()).toBe(true);
    stock.amount = 0;
    expect(pouring()).toBe(false);
    stock.amount = 5;
    s.orders[0].phase = 'ready';
    expect(pouring()).toBe(false);
  });
});
