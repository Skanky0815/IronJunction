import { afterEach, expect, it } from 'vitest';
import { sawHead } from '../helpers/saw-zone';
import type { CargoStep } from '../../src/shared/shunting-types';
import type { GameState } from '../../src/shared/types';
import { applyCommand, tick } from '../../src/simulation/engine';
import { quarryGameSetup } from '../../src/review/quarry-game-setup';
import { createWorld } from '../../src/simulation/world';
import { industry } from '../../src/simulation/industries';
import { storeState } from '../../src/simulation/economy-state';
import { validateSave } from '../../src/persistence/save';
import { underQuarry } from '../../src/simulation/quarry-site';

const saw = industry('saw', createWorld());
const sawFacility = saw.loadingFacility;
afterEach(() => {
  saw.loadingFacility = sawFacility;
});
function until(s: GameState, done: () => boolean, max = 12000) {
  for (let i = 0; i < max && !done(); i++) tick(s);
  expect(done(), s.shunting[0]?.reason || s.consists[0].status).toBe(true);
}
function plan(s: GameState, step: CargoStep, follow = false) {
  applyCommand(s, {
    type: 'planShunting',
    locomotiveId: 'lok-01',
    steps: [
      step,
      ...(follow
        ? [
            {
              kind: 'drive' as const,
              edgeId: 'mine',
              distance: s.network.edges.mine.geometry.length - 25,
              label: 'Auslauf räumen',
            },
          ]
        : []),
    ],
  });
  applyCommand(s, { type: 'startShunting', locomotiveId: 'lok-01' });
  s.paused = false;
}
function loadStep(s: GameState): CargoStep {
  return {
    kind: 'load',
    site: 'mine',
    label: 'Schotterwerk',
    orderIds: s.orders.filter((o) => o.site === 'mine').map((o) => o.id),
  };
}
it('completes positioning, loading and closing before continuing the chain without losing goods or vehicles', () => {
  const s = quarryGameSetup(),
    c = s.consists[0],
    ids = Object.keys(s.vehicles).sort();
  const mass = storeState(s, 'mine', 'Schotter')!.amount;
  plan(s, loadStep(s), true);
  const calls = () =>
    s.events
      .filter((e) => e.radio?.speaker === 'emil-kroll')
      .map((e) => e.radio?.line?.id);
  until(s, () => c.quarry?.phase === 'load');
  expect(calls()).toEqual([]);
  tick(s);
  expect(calls()).toEqual(['quarry-loading']);
  until(s, () => s.shunting[0].current > 0);
  expect(calls()).toEqual(['quarry-loading', 'cargo-loaded']);
  expect(c.quarry).toBeUndefined();
  expect(
    s.orders.filter((o) => o.site === 'mine').every((o) => o.phase === 'ready'),
  ).toBe(true);
  expect(
    storeState(s, 'mine', 'Schotter')!.amount +
      c.vehicleIds.reduce((sum, id) => sum + s.vehicles[id].load, 0),
  ).toBeCloseTo(mass);
  until(s, () => s.shunting[0].status === 'done');
  expect(Object.keys(s.vehicles).sort()).toEqual(ids);
  expect(validateSave(s)).toEqual(s);
});
it('pauses partial work, saves it and resumes with no duplicate loading', () => {
  let s = quarryGameSetup();
  const step = loadStep(s);
  plan(s, step);
  until(s, () => s.vehicles['wagen-01'].load >= 2);
  const amount = s.vehicles['wagen-01'].load;
  applyCommand(s, { type: 'pauseShunting', locomotiveId: 'lok-01' });
  expect(s.consists[0].quarry?.phase).toBe('close');
  until(s, () => !s.consists[0].quarry);
  expect(s.vehicles['wagen-01'].load).toBe(amount);
  s = validateSave(s);
  applyCommand(s, { type: 'startShunting', locomotiveId: 'lok-01' });
  until(s, () => s.shunting[0].status === 'done');
  expect(s.vehicles['wagen-01'].load).toBe(15);
});
it('waits for opening hours without advancing and rejects unsupported unloading', () => {
  const s = quarryGameSetup();
  s.time = 23 * 3600;
  plan(s, loadStep(s), true);
  for (let i = 0; i < 80; i++) tick(s);
  expect(s.shunting[0].current).toBe(0);
  expect(s.vehicles['wagen-01'].load).toBe(0);
  expect(s.shunting[0].reason).toContain('Uhr');
  expect(underQuarry(s, 'wagen-01')).toBe(true);
  applyCommand(s, { type: 'cancelShunting', locomotiveId: 'lok-01' });
  applyCommand(s, {
    type: 'planShunting',
    locomotiveId: 'lok-01',
    steps: [{ ...loadStep(s), kind: 'unload' }],
  });
  expect(s.events.at(-1)?.kind).toBe('warning');
});
it('does not silently skip a loading step whose wagon was removed', () => {
  const s = quarryGameSetup();
  plan(s, loadStep(s));
  s.consists[0].vehicleIds = ['lok-01'];
  tick(s);
  expect(s.shunting[0]).toMatchObject({
    current: 0,
    started: false,
    status: 'running',
  });
  expect(s.shunting[0].reason).toContain('angekuppelt');
  for (let i = 0; i < 60; i++) tick(s);
  const calls = s.events.filter((e) => e.radio?.line?.id === 'shunt-blocked');
  expect(calls).toHaveLength(1);
  expect(calls[0].radio?.speaker).toBe('otto-krueger');
  expect(calls[0].message).toContain(s.vehicles['wagen-01'].number);
  s.consists[0].vehicleIds.push('wagen-01', 'wagen-02', 'wagen-03');
  tick(s);
  expect(
    s.events.filter((e) => e.radio?.line?.id === 'shunt-start'),
  ).toHaveLength(1);
});
it('uses the same station path for unloading at a second data-defined facility', () => {
  saw.loadingFacility = {
    operations: ['unload'],
    requiresLocomotive: true,
    handling: 'zone',
  };
  const s = createWorld(),
    c = s.consists[0];
  c.vehicleIds = ['lok-01', 'wagen-04', 'wagen-05', 'wagen-06'];
  s.consists = s.consists.filter(
    (other) => other.id === c.id || !other.vehicleIds.includes('wagen-04'),
  );
  c.path = [{ edgeId: 'saw', direction: 1 }];
  c.head = sawHead(s);
  const orders = s.orders.filter((o) => c.vehicleIds.includes(o.vehicleId));
  expect(
    orders.every((o) => o.operation === 'unload' && o.site === 'saw'),
  ).toBe(true);
  const store = storeState(s, 'saw', 'Stückgut')!;
  const before = store.amount + store.consumed - store.produced;
  const carried = orders.reduce(
    (sum, o) => sum + s.vehicles[o.vehicleId].load,
    0,
  );
  plan(s, {
    kind: 'unload',
    site: 'saw',
    orderIds: orders.map((o) => o.id),
    label: 'Testanlage',
  });
  until(s, () => s.shunting[0].status === 'done', 200000);
  expect(store.amount + store.consumed - store.produced).toBeCloseTo(
    before + carried,
  );
  expect(
    c.vehicleIds
      .filter((id) => id !== 'lok-01')
      .every((id) => s.vehicles[id].load === 0),
  ).toBe(true);
});
