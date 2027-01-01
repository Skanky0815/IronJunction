import { describe, expect, it } from 'vitest';
import { wagonLevel } from '../../src/test-levels/levels/wagen';
import { TRAIN_CONSIST } from '../../src/test-levels/kit-wagon-layout';
import {
  brakeEquipment,
  freightBrakeReport,
} from '../../src/simulation/freight-brakes';
import {
  assignedBrakemen,
  trainBrakeRule,
  trainBrakemen,
} from '../../src/simulation/train-brakemen';
import { formationViolations } from '../../src/simulation/transfer-formation';
import { formationVehicles } from '../../src/simulation/transfer-formation-rules';
import { reverseConsist } from '../../src/simulation/engine-coupling';
import { vehicleEntry } from '../../src/rendering/vehicle-catalog';
import { brakeCabMount } from '../../src/rendering/brake-cab-interior';
import { wagonClass } from '../../src/simulation/wagon-classes';
import type { Consist, GameState } from '../../src/shared/types';

const CORRIDOR = ['ab4u', 'b4u', 'bc4u', 'c4u'];
const key = (s: GameState, id: string) => wagonClass(s.vehicles[id].model)?.key;

function train(level: string) {
  const s = wagonLevel(level).build();
  const c = s.consists.find((x) => x.id === TRAIN_CONSIST)!;
  c.movementMode = 'train';
  return { s, c };
}

function mixed() {
  const a = train('wagen-abteilwagen'),
    b = train('wagen-d-zug');
  const wagons = b.c.vehicleIds.slice(1);
  for (const id of wagons) a.s.vehicles[id] = b.s.vehicles[id];
  a.c.vehicleIds.splice(3, 0, ...wagons);
  return a;
}

function expectConsistent(s: GameState, c: Consist) {
  const shown = trainBrakemen(s, c).map((m) => m.vehicleId);
  const assigned = assignedBrakemen(s, c);
  expect([...shown].sort()).toEqual([...assigned].sort());
  const vehicles = formationVehicles(c.vehicleIds.map((id) => s.vehicles[id]));
  const rule = trainBrakeRule(s);
  const report = freightBrakeReport(vehicles, rule, assigned);
  expect(formationViolations(vehicles, assigned, rule, report)).toEqual([]);
  for (const id of shown) expect(CORRIDOR).not.toContain(key(s, id));
  return shown;
}

describe('Bremser auf Personenwagen', () => {
  it('trennt Handbremse, durchgehende Bremse und Bremserplatz je Bauart', () => {
    const { s, c } = train('wagen-abteilwagen'),
      d = train('wagen-d-zug');
    for (const id of c.vehicleIds.slice(1)) {
      const brake = brakeEquipment(s.vehicles[id]);
      expect(brake.handWeight).toBe(10);
      expect(brake.automaticWeight).toBeGreaterThan(0);
      const v = s.vehicles[id];
      expect(brakeCabMount(vehicleEntry(v)!.parts!(v))).not.toBeNull();
    }
    for (const id of d.c.vehicleIds.slice(1)) {
      const brake = brakeEquipment(d.s.vehicles[id]);
      const hasBrake = ['wr4u', 'wr6u', 'ciwl1868', 'ciwl1180'].includes(
        key(d.s, id)!,
      );
      expect(brake.handWeight).toBe(hasBrake ? 10 : 0);
      if (hasBrake)
        expect(
          brakeCabMount(
            vehicleEntry(d.s.vehicles[id])!.parts!(d.s.vehicles[id]),
          ),
        ).not.toBeNull();
      expect(brake.automaticWeight).toBeGreaterThan(0);
    }
  });

  it('besetzt den Abteilwagenzug nach der gemeinsamen Regel', () => {
    const { s, c } = train('wagen-abteilwagen');
    const shown = expectConsistent(s, c);
    expect(shown.length).toBeGreaterThan(0);
    expect(shown.length).toBeLessThan(c.vehicleIds.length - 1);
  });

  it('lässt reine 4ü-Verbände ohne Bremser', () => {
    const { s, c } = train('wagen-d-zug');
    expect(expectConsistent(s, c)).toEqual([]);
  });

  it('teilt gemischte Züge regelgerecht zu, auch in Gegenrichtung und nach Laden', () => {
    const { s, c } = mixed();
    const shown = expectConsistent(s, c);
    reverseConsist(s, c);
    expect([...expectConsistent(s, c)].sort()).toEqual([...shown].sort());
    const restored = JSON.parse(JSON.stringify(s)) as GameState;
    const again = restored.consists.find((x) => x.id === c.id)!;
    expect([...expectConsistent(restored, again)].sort()).toEqual(
      [...shown].sort(),
    );
  });

  it('zeigt bei Rangierfahrt keine Bremser', () => {
    const { s, c } = train('wagen-abteilwagen');
    c.movementMode = 'shunt';
    expect(trainBrakemen(s, c)).toEqual([]);
  });
});
