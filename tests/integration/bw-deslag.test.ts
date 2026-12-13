import { canService, inDepot } from '../../src/simulation/service';
import { overSlagPit } from '../../src/simulation/slag-pit';
import { expect, it } from 'vitest';
import { applyCommand, tick } from '../../src/simulation/engine';
import { createWorld } from '../../src/simulation/world';
import { validateSave } from '../../src/persistence/save';
import { runUntil } from '../helpers/scenario';

it('approaches the pit, preserves a running service on save and empties only the ashpan', () => {
  const s = createWorld(),
    c = s.consists[0],
    v = s.vehicles['lok-01'];
  c.path = [{ edgeId: 'smokebox', direction: 1 }];
  c.head = 52;
  s.interlockingMode = 'automatic';
  const fuel = v.fuel;
  applyCommand(s, { type: 'service', kind: 'deslag', consistId: c.id });
  expect(c.service).toBeUndefined();
  applyCommand(s, { type: 'driveToSlagPit', vehicleId: v.id });
  runUntil(s, () => c.service?.kind === 'deslag');
  expect(v.slagKg).toBeGreaterThan(0);
  expect(v.slagKg).toBeCloseTo((fuel - v.fuel) * 0.1);
  const { condition, water } = v;
  tick(s);
  const saved = validateSave(JSON.parse(JSON.stringify(s)));
  runUntil(saved, () => !saved.consists[0].service);
  expect(saved.vehicles[v.id]).toMatchObject({
    condition,
    water,
    slagKg: 0,
    fuel: v.fuel,
  });
  expect(saved.reservations).toHaveLength(0);
});

it('drives back from the smokebox stand and stops over the separate pit', () => {
  const s = createWorld();
  const c = s.consists[0];
  const v = s.vehicles['lok-01'];
  s.interlockingMode = 'automatic';
  c.path = [{ edgeId: 'smokebox', direction: 1 }];
  c.head = s.network.edges.smokebox.geometry.length - 2;
  v.slagKg = 12.5;
  expect(canService(s, c, 'repair')).toBeNull();
  expect(canService(s, c, 'deslag')).toBeTruthy();
  applyCommand(s, { type: 'driveToSlagPit', vehicleId: v.id });
  expect(c.journey?.service).toBe('deslag');
  const saved = validateSave(JSON.parse(JSON.stringify(s)));
  const train = saved.consists[0];
  runUntil(saved, () => train.service?.kind === 'deslag');
  expect(overSlagPit(saved, train)).toBe(true);
  expect(inDepot(saved, train)).toBe(false);
  runUntil(saved, () => !train.service);
  applyCommand(saved, { type: 'driveToWorkshop', vehicleId: v.id });
  runUntil(saved, () => train.service?.kind === 'repair');
  expect(inDepot(saved, train)).toBe(true);
  expect(overSlagPit(saved, train)).toBe(false);
  const completed = () =>
    saved.events.filter((e) => e.radio?.line?.id.startsWith('service-'));
  expect(completed()).toHaveLength(1);
  runUntil(saved, () => !train.service);
  const calls = completed();
  expect(calls.map((e) => e.radio?.line?.id)).toEqual([
    'service-deslag',
    'service-smokebox',
  ]);
  for (const event of calls) {
    expect(event.radio).toMatchObject({
      role: 'driver',
      speaker: 'otto-krueger',
      targets: [{ kind: 'vehicle', id: v.id }],
    });
  }
  expect(calls[1].message).toContain('Rauchkammer');
  expect(validateSave(structuredClone(saved)).events).toEqual(saved.events);
});
