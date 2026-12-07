import { expect, it } from 'vitest';
import { applyCommand, tick } from '../../src/simulation/engine';
import { createWorld } from '../../src/simulation/world';
import { storeState } from '../../src/simulation/economy-state';
import { pickStep } from '../../src/ui/shunting/shunting-options';

it('couples the wagons, pushes them into the sawmill zone and unloads them', () => {
  const s = createWorld();
  applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
  const wagons = ['wagen-04', 'wagen-05', 'wagen-06'];
  const couple = pickStep(s, 'lok-01', [], {
    kind: 'vehicle',
    id: 'wagen-04',
  })!;
  const unload = pickStep(s, 'lok-01', [couple], {
    kind: 'track',
    edgeId: 'saw',
    distance: s.network.edges.saw.geometry.length - 30,
  })!;
  expect(unload).toMatchObject({ kind: 'unload', site: 'saw' });
  const store = storeState(s, 'saw', 'Stückgut')!;
  const before = store.amount + store.consumed - store.produced;
  const carried = wagons.reduce((sum, id) => sum + s.vehicles[id].load, 0);
  applyCommand(s, {
    type: 'planShunting',
    locomotiveId: 'lok-01',
    steps: [couple, unload],
  });
  applyCommand(s, { type: 'startShunting', locomotiveId: 'lok-01' });
  s.paused = false;
  const order = s.shunting[0];
  for (let i = 0; i < 200000 && order.status === 'running'; i++) tick(s);
  expect(order.status, order.reason).toBe('done');
  expect(wagons.every((id) => s.vehicles[id].load === 0)).toBe(true);
  expect(store.amount + store.consumed - store.produced).toBeCloseTo(
    before + carried,
  );
});
