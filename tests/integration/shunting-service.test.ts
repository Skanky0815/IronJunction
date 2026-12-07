import { expect, it } from 'vitest';
import { applyCommand, tick } from '../../src/simulation/engine';
import { createWorld } from '../../src/simulation/world';
import { validateSave } from '../../src/persistence/save';
import type { ShuntStep } from '../../src/shared/types';
import { supplyCapacity } from '../../src/simulation/locomotive-classes';

const STEPS: ShuntStep[] = [
  { kind: 'water', craneId: 'depot', label: 'Wasserkran Bw' },
  { kind: 'coal', craneId: 'bw', label: 'Bekohlung Bw' },
];

it('runs water and coal steps at the cranes before finishing the shunting order', () => {
  const s = createWorld();
  const loco = s.vehicles['lok-01'];
  loco.water = supplyCapacity(loco).water / 4;
  loco.fuel = supplyCapacity(loco).fuel / 4;
  applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
  applyCommand(s, {
    type: 'planShunting',
    locomotiveId: 'lok-01',
    steps: STEPS,
  });
  expect(validateSave(JSON.parse(JSON.stringify(s)))).toEqual(s);
  applyCommand(s, { type: 'startShunting', locomotiveId: 'lok-01' });
  s.paused = false;
  const order = s.shunting[0];
  let watered = false;
  for (let i = 0; i < 40000 && order.status === 'running'; i++) {
    tick(s);
    watered ||= order.current === 1;
  }
  expect(order.status, order.reason).toBe('done');
  expect(watered).toBe(true);
  expect(loco.water).toBeGreaterThan(supplyCapacity(loco).water * 0.9);
  expect(loco.fuel).toBeGreaterThan(supplyCapacity(loco).fuel / 4);
});

it('rejects service steps at unknown cranes', () => {
  const s = createWorld();
  applyCommand(s, {
    type: 'planShunting',
    locomotiveId: 'lok-01',
    steps: [{ kind: 'water', craneId: 'nowhere', label: 'X' }],
  });
  expect(s.shunting).toHaveLength(0);
  expect(s.events.at(-1)?.message).toContain('Ungültige Auftragskette');
});

it('drives into the locomotive shed and repairs as a shunting step', () => {
  const s = createWorld();
  const loco = s.vehicles['lok-01'];
  loco.condition = 0.5;
  applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
  applyCommand(s, {
    type: 'planShunting',
    locomotiveId: 'lok-01',
    steps: [{ kind: 'repair', craneId: 'shed', label: 'Lokschuppen' }],
  });
  applyCommand(s, { type: 'startShunting', locomotiveId: 'lok-01' });
  s.paused = false;
  const order = s.shunting[0];
  let repairing = false;
  for (let i = 0; i < 40000 && order.status === 'running'; i++) {
    tick(s);
    repairing ||= s.consists.some((c) => c.service?.kind === 'repair');
  }
  expect(order.status, order.reason).toBe('done');
  expect(repairing).toBe(true);
  expect(loco.condition).toBeGreaterThan(0.5);
});

it('refuses to take wagons into the workshop', () => {
  const s = createWorld();
  const c = s.consists.find((c) => c.vehicleIds.includes('lok-01'))!;
  c.vehicleIds.push('wagen-01');
  applyCommand(s, { type: 'driveToWorkshop', vehicleId: 'lok-01' });
  expect(s.events.at(-1)?.message).toContain('ohne Wagen');
  expect(c.journey).toBeUndefined();
});
