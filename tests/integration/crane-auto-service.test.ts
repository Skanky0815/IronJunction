import { describe, it, expect } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import { applyCommand, FIXED_DT, tick } from '../../src/simulation/engine';
import { validateSave } from '../../src/persistence/save';
import { waterCraneGoal } from '../../src/simulation/water-crane-goal';
import { coalCraneGoal } from '../../src/simulation/coal-crane-goal';
import { stock, storeState } from '../../src/simulation/economy-state';
import { locomotiveClass } from '../../src/simulation/locomotive-classes';
import { locomotiveVehicle } from '../../src/simulation/locomotive-vehicle';
function setup(kind: 'water' | 'coal', aligned = false, model?: string) {
  const s = createWorld(),
    c = s.consists[0];
  c.path = [{ edgeId: 'shed', direction: 1 }];
  c.head = 100;
  if (model) {
    const spec = locomotiveClass(model)!;
    s.vehicles['lok-01'] = locomotiveVehicle(spec, 'lok-01', spec.number);
  }
  s.vehicles['lok-01'].water = 1000;
  s.vehicles['lok-01'].fuel = 1000;
  s.interlockingMode = 'automatic';
  const command =
    kind === 'water'
      ? {
          type: 'driveToWaterCrane' as const,
          vehicleId: 'lok-01',
          craneId: 'depot',
        }
      : {
          type: 'driveToCoalCrane' as const,
          vehicleId: 'lok-01',
          craneId: 'bw',
        };
  if (aligned)
    c.head = (
      kind === 'water'
        ? waterCraneGoal(s, 'lok-01', 'depot')
        : coalCraneGoal(s, 'lok-01', 'bw')
    )!.distance;
  return { s, c, command };
}
for (const kind of ['water', 'coal'] as const)
  describe(`${kind} click-to-service`, () => {
    it('starts directly at the filling point without moving and freezes during pause', () => {
      const { s, c, command } = setup(kind, true),
        head = c.head;
      applyCommand(s, command);
      expect(c.service?.kind).toBe(kind);
      expect(c.head).toBe(head);
      expect(c.target).toBeNull();
      expect(s.reservations).toHaveLength(0);
      const before = structuredClone(c.service);
      s.paused = true;
      tick(s);
      expect(c.service).toEqual(before);
      expect(validateSave(s)).toEqual(s);
    });
    it('keeps the supply intent across a save and starts only after arrival and route release', () => {
      const { s, c, command } = setup(kind);
      applyCommand(s, command);
      expect(c.journey?.service).toBe(kind);
      expect(c.service).toBeUndefined();
      for (let i = 0; i < 50; i++) tick(s);
      const loaded = validateSave(s),
        restored = loaded.consists[0];
      for (let i = 0; i < 5000 && !c.service; i++) {
        tick(s);
        tick(loaded);
      }
      expect(loaded).toEqual(s);
      expect(restored.service?.kind).toBe(kind);
      expect(c.speed).toBe(0);
      expect(c.target).toBeNull();
      expect(c.journey).toBeUndefined();
      expect(s.reservations.filter((r) => r.consistId === c.id)).toHaveLength(
        0,
      );
    });
    it('cancels the follow-up service on manual stop and does not apply it to a new destination', () => {
      const { s, c, command } = setup(kind);
      applyCommand(s, command);
      applyCommand(s, { type: 'stop', consistId: c.id });
      for (let i = 0; i < 300; i++) tick(s);
      expect(c.journey).toBeUndefined();
      expect(c.service).toBeUndefined();
      applyCommand(s, {
        type: 'driveTo',
        consistId: c.id,
        edgeId: 'shed',
        distance: 210,
      });
      expect(c.journey?.service).toBeUndefined();
      for (let i = 0; i < 5000 && (c.journey || c.target !== null); i++)
        tick(s);
      expect(c.service).toBeUndefined();
    });
    it('rejects unknown persisted follow-up services', () => {
      const { s, c, command } = setup(kind);
      applyCommand(s, command);
      Object.assign(c.journey!, { service: 'wash' });
      expect(() => validateSave(s)).toThrow('Versorgungsauftrag');
    });
  });
it('does not create coal when the bunker is empty', () => {
  const { s, c, command } = setup('coal', true);
  storeState(s, 'bw', 'Kohle')!.amount = 0;
  const before = stock(s, 'bw', 'Kohle');
  applyCommand(s, command);
  expect(c.service).toBeUndefined();
  expect(s.events.at(-1)?.message).toContain('leer');
  expect(stock(s, 'bw', 'Kohle')).toBe(before);
});
it('refuses another coal cycle when the locomotive is full', () => {
  const { s, c, command } = setup('coal', true);
  s.vehicles['lok-01'].fuel = 1900;
  applyCommand(s, command);
  expect(c.service).toBeUndefined();
  expect(s.events.at(-1)?.message).toContain('bereits voll');
});

for (const model of [
  'Bayerische G 5/5',
  'Bayerische G 3/4 H',
  'Bayerische P 3/5 N',
  'Bayerische Gt 2×4/4',
  'Bayerische D II',
  'Bayerische R 3/3',
  'Sächsische I TV',
  'Württembergische T 5',
  'Badische VI b',
  'Badische VI c',
])
  it.each(['water', 'coal'] as const)(
    'fills ' + model + ' at its %s crane',
    (kind) => {
      const { s, c, command } = setup(kind, true, model);
      applyCommand(s, command);
      expect(c.service?.kind).toBe(kind);
      const ticks = Math.ceil(c.service!.remaining / FIXED_DT) + 1;
      for (let i = 0; i < ticks && c.service; i++) tick(s);
      expect(c.service).toBeUndefined();
      const key = kind === 'water' ? 'water' : 'fuel';
      expect(s.vehicles['lok-01'][key]).toBeCloseTo(
        locomotiveClass(model)![key],
        8,
      );
    },
  );
