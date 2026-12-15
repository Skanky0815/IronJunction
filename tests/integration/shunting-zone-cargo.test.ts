import { expect, it } from 'vitest';
import { applyCommand, tick } from '../../src/simulation/engine';
import { loadingWorld } from '../../src/test-levels/loading-world';
import { storeState } from '../../src/simulation/economy-state';
import { pickStep } from '../../src/ui/shunting/shunting-options';

it('keeps wagons coupled at an intermediate stop outside the sawmill zone', () => {
  const s = loadingWorld();
  const c = s.consists.find((g) => g.vehicleIds.includes('wagen-04'))!;
  s.consists = s.consists.filter((g) => !g.vehicleIds.includes('lok-01'));
  c.vehicleIds.push('lok-01');
  const step = pickStep(s, 'lok-01', [], {
    kind: 'track',
    edgeId: 'saw',
    distance: 60,
  })!;
  expect(step.kind).toBe('unload');
  applyCommand(s, {
    type: 'planShunting',
    locomotiveId: 'lok-01',
    steps: [step],
  });
  applyCommand(s, { type: 'startShunting', locomotiveId: 'lok-01' });
  s.shunting[0].started = true;
  const ids = [...c.vehicleIds];
  s.paused = false;
  tick(s);
  expect(s.shunting[0].reason).toContain('Ladezone');
  expect(c.vehicleIds).toEqual(ids);
  expect(c.uncoupling).toBeUndefined();
});

it('couples the wagons, parks them in the sawmill zone and lets them unload on their own', () => {
  const s = loadingWorld();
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
  const loco = s.consists.find((c) => c.vehicleIds.includes('lok-01'))!;
  expect(wagons.some((id) => loco.vehicleIds.includes(id))).toBe(false);
  expect(s.orders.some((o) => o.phase === 'working')).toBe(false);
  const parked = s.events.filter((e) => e.radio?.line?.id === 'wagons-parked');
  expect(parked).toHaveLength(1);
  expect(parked[0].radio!.targets[0]).toEqual({
    kind: 'vehicle',
    id: 'lok-01',
  });
  expect(parked[0].message).toBe(
    '3 Wagen am Sägewerk · Schnittholzgleis zum Entladen abgestellt. Die Arbeit beginnt nach fünf Minuten.',
  );
  for (
    let i = 0;
    i < 600000 && wagons.some((id) => s.vehicles[id].load > 0);
    i++
  )
    tick(s);
  expect(wagons.every((id) => s.vehicles[id].load === 0)).toBe(true);
  expect(store.amount + store.consumed - store.produced).toBeCloseTo(
    before + carried,
  );
});
