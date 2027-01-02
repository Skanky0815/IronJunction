import { startRegion } from '../../src/simulation/region-start';
import { repairStands } from '../../src/simulation/level-depot';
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
  expect(v.smokeboxKg).toBeCloseTo((fuel - v.fuel) * 0.02);
  const { condition, water, smokeboxKg } = v;
  tick(s);
  const saved = validateSave(JSON.parse(JSON.stringify(s)));
  runUntil(saved, () => !saved.consists[0].service);
  expect(saved.vehicles[v.id]).toMatchObject({
    condition,
    water,
    slagKg: 0,
    smokeboxKg,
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
  expect(canService(s, c, 'repair')).toBeTruthy();
  expect(canService(s, c, 'smokebox')).toBeTruthy();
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
  expect(train.journey?.service).toBe('smokebox');
  expect(validateSave(structuredClone(saved))).toEqual(saved);
  runUntil(saved, () => train.service?.kind === 'smokebox');
  expect(validateSave(structuredClone(saved))).toEqual(saved);
  expect(inDepot(saved, train, 'smokebox')).toBe(true);
  expect(overSlagPit(saved, train)).toBe(false);
  const completed = () =>
    saved.events.filter((e) => e.radio?.line?.id.startsWith('service-'));
  expect(completed()).toHaveLength(1);
  runUntil(saved, () => !train.service);
  expect(saved.vehicles[v.id].smokeboxKg).toBe(0);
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

it('cleans the smokebox without workshop charges, repairs or resetting maintenance', () => {
  const s = createWorld();
  const c = s.consists[0];
  const v = s.vehicles['lok-01'];
  c.path = [{ edgeId: 'smokebox', direction: 1 }];
  c.head = s.network.edges.smokebox.geometry.length - 2;
  v.smokeboxKg = 2.5;
  v.slagKg = 12.5;
  v.condition = 65;
  v.mileage = 90;
  const balance = s.ledger.balance;
  const maintained = { ...v.maintained };
  applyCommand(s, { type: 'service', consistId: c.id, kind: 'repair' });
  expect(c.service).toBeUndefined();
  applyCommand(s, { type: 'service', consistId: c.id, kind: 'smokebox' });
  expect(c.service).toEqual({ kind: 'smokebox', remaining: 120 });
  expect(s.ledger.balance).toBe(balance);
  tick(s);
  const saved = validateSave(structuredClone(s));
  runUntil(saved, () => !saved.consists[0].service);
  expect(saved.vehicles[v.id]).toMatchObject({
    smokeboxKg: 0,
    slagKg: 12.5,
    condition: 65,
    maintained,
  });
  expect(canService(saved, saved.consists[0], 'smokebox')).toBeTruthy();
});

it('rejects invalid smokebox masses and a repair at the outdoor stop on load', () => {
  const s = createWorld();
  const c = s.consists[0];
  c.path = [{ edgeId: 'smokebox', direction: 1 }];
  c.head = s.network.edges.smokebox.geometry.length - 2;
  const v = s.vehicles['lok-01'];
  v.smokeboxKg = -1;
  expect(() => validateSave(structuredClone(s))).toThrow();
  v.smokeboxKg = 1;
  c.service = { kind: 'repair', remaining: 10 };
  expect(() => validateSave(structuredClone(s))).toThrow();
});

it.each(['manual', 'automatic'] as const)(
  'fährt die T 3 aus Stand 1 zur Rauchkammerreinigung in Falkenried (%s)',
  (mode) => {
    const s = startRegion('falkenried');
    const c = s.consists.find((c) => c.id === 'c1')!;
    const v = s.vehicles['lok-01'];
    const stand = repairStands(s.network).find((x) => x.stall === 1)!;
    expect(c.path).toEqual([{ edgeId: stand.edgeId, direction: 1 }]);
    expect(c.head).toBeCloseTo(stand.distance);
    expect(c.head - v.length).toBeGreaterThanOrEqual(stand.low);
    s.interlockingMode = mode;
    s.paused = false;
    applyCommand(s, {
      type: 'driveTo',
      consistId: c.id,
      edgeId: 'bwLead',
      distance: s.network.edges.bwLead.geometry.length - 30,
    });
    runUntil(
      s,
      () =>
        !c.journey &&
        c.target === null &&
        c.path.some((l) => l.edgeId === 'bwLead'),
      4000,
    );
    applyCommand(s, { type: 'switch', switchId: 'W14' });
    applyCommand(s, {
      type: 'driveToWorkshop',
      vehicleId: v.id,
      edgeId: 'smokebox',
    });
    runUntil(s, () => c.service?.kind === 'smokebox', 5000);
    expect(inDepot(s, c, 'smokebox')).toBe(true);
    expect(v.facing).toBe(1);
    expect(v.smokeboxKg).toBeGreaterThan(0);
    runUntil(s, () => !c.service, 2500);
    expect(v.smokeboxKg).toBe(0);
  },
);
