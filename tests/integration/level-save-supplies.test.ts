import { stationKeys } from '../../src/shared/district';
import { expect, it } from 'vitest';
import { levelData } from '../../src/levels/catalog';
import { validateSave } from '../../src/persistence/save';
import { startStation } from '../../src/simulation/district';
import { applyCommand } from '../../src/simulation/engine';
import { canService } from '../../src/simulation/service';
import { waterCraneSites, craneStops } from '../../src/simulation/water-cranes';
import { supplyOptions } from '../../src/simulation/water-crane-goal';
import { validSupplyGoal } from '../../src/simulation/supply-goal';

it.each(stationKeys)(
  'prüft den Sandvorrat beim Start und Laden von %s gegen dieselben Leveldaten',
  (key) => {
    const level = levelData(key),
      original = level.depot;
    const capacity = original ? original.service.stock + 137 : 0;
    try {
      if (original) level.depot = { ...original, service: { stock: capacity } };
      const state = startStation(key, false);
      expect(state.workshop.sand).toBe(capacity);
      expect(validateSave(state).workshop.sand).toBe(capacity);
      state.workshop.sand = capacity === 0 ? 1500 : capacity + 1;
      expect(() => validateSave(state)).toThrow('Sandbestand');
    } finally {
      level.depot = original;
    }
  },
  30000,
);

it('setzt einen Wasserdienst nur an einem ausdrücklich ausgewiesenen früheren Standort fort', () => {
  const level = levelData('falkenried'),
    original = level.depot!;
  try {
    level.depot = {
      ...original,
      waterContinuations: [{ edgeId: 'g1', distance: 300, tolerance: 1 }],
    };
    const s = startStation('falkenried', false),
      c = s.consists[0];
    c.path = [{ edgeId: 'g1', direction: 1 }];
    c.head = 300 + s.vehicles[c.vehicleIds[0]].length / 2;
    expect(canService(s, c, 'water')).not.toBeNull();
    c.service = { kind: 'water', remaining: 10 };
    expect(validateSave(s).consists[0].service).toEqual(c.service);
    level.depot = { ...original, waterContinuations: [] };
    expect(() => validateSave(s)).toThrow('Lokdienst außerhalb');
  } finally {
    level.depot = original;
  }
});

it.each([
  ['water', 'driveToWaterCrane', 'depot'],
  ['coal', 'driveToCoalCrane', 'bw'],
  ['sand', 'driveToSand', 'sand'],
] as const)(
  'verwirft für %s ein falsches Ziel auf dem richtigen Gleis',
  (kind, type, craneId) => {
    const s = startStation('falkenried', false),
      c = s.consists[0],
      vehicleId = c.vehicleIds[0];
    c.path = [{ edgeId: 'shed', direction: 1 }];
    c.head = 100;
    Object.assign(s.vehicles[vehicleId], { water: 1000, fuel: 1000, sand: 0 });
    s.interlockingMode = 'automatic';
    applyCommand(s, { type, vehicleId, craneId });
    expect(c.journey?.service).toBe(kind);
    expect(validateSave(s).consists[0].journey).toEqual(c.journey);
    const target = c.journey!.final ?? c.journey!;
    target.distance = 1;
    expect(() => validateSave(s)).toThrow('Versorgungsauftrag');
  },
);

it('berücksichtigt beim zweiseitigen Kran beide Gleise und die geplante Ankunft', () => {
  const s = startStation('westhafen', false),
    v = Object.values(s.vehicles).find((v) => v.kind === 'locomotive')!;
  const crane = waterCraneSites(s.network).find((site) => site.secondEdgeId)!;
  const stops = craneStops(s.network, crane);
  expect(stops).toHaveLength(2);
  for (const site of stops) {
    const option = supplyOptions(s, v, site)[0];
    expect(validSupplyGoal(s, v, 'water', option.goal, option)).toBe(true);
    expect(
      validSupplyGoal(s, v, 'water', option.goal, {
        direction: option.direction === 1 ? -1 : 1,
        facing: option.facing,
      }),
    ).toBe(false);
    expect(
      validSupplyGoal(s, v, 'water', { ...option.goal, distance: 1 }),
    ).toBe(false);
  }
}, 30000);
