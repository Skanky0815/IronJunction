import { describe, expect, it } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import { wagonClasses } from '../../src/simulation/wagon-classes';
import { wagonVehicle } from '../../src/simulation/wagon-vehicles';
import { standardVariant } from '../../src/simulation/vehicle-variants';
import { freightBaggage } from '../../src/simulation/freight-fleet';
import {
  serviceLocomotive,
  serviceLines,
} from '../../src/simulation/train-services';
import {
  brakeEquipment,
  freightBrakeReport,
} from '../../src/simulation/freight-brakes';
import { freightBrakemen } from '../../src/simulation/train-brakemen';
import { brakeFreightPlan } from '../../src/simulation/freight-brake-planning';
import type { PlannedFreightWagon } from '../../src/simulation/freight-planning';
import { freightBrakemanState } from '../../src/test-levels/kit-freight';

function wagon(key: string, cab: boolean, id = key) {
  const c = wagonClasses.find((c) => c.key === key)!;
  return wagonVehicle(
    c,
    { id, number: id, owner: 'Test' },
    { ...standardVariant, brakeCab: cab },
  );
}

const rule = { speedKmh: 30, gradientPermille: 0 };

describe('Bremsprüfung der Übergabe', () => {
  it('unterscheidet offene Handbremse, Bremserhaus und ungebremsten Wagen', () => {
    expect(brakeEquipment(wagon('omk', false))).toMatchObject({
      handWeight: 8,
      openStand: true,
    });
    expect(brakeEquipment(wagon('omk', true))).toMatchObject({
      handWeight: 8,
      openStand: false,
    });
    expect(brakeEquipment(wagon('g', false)).handWeight).toBe(0);
    expect(brakeEquipment(wagon('g', true)).handWeight).toBe(10);
  });

  it('zählt beim HH-Paar vier Achsen, aber nur die einzelne Hausbremse', () => {
    expect(brakeEquipment(wagon('hh', false))).toMatchObject({
      axles: 4,
      handWeight: 0,
    });
    const braked = wagon('hhcab', true);
    expect(brakeEquipment(braked)).toMatchObject({
      axles: 4,
      handWeight: 10,
      openStand: false,
    });
    const report = freightBrakeReport([braked], rule);
    expect(report.mass).toBe(19.5);
    expect(report.brakeWeight).toBe(10);
    expect(
      freightBrakeReport(
        Array.from({ length: 3 }, (_, i) => wagon('hh', false, `hh-${i}`)),
        rule,
      ).unbrakedIds,
    ).toHaveLength(3);
  });

  it('ersetzt ein ungebremstes Langholzpaar nur durch die gebremste Paarvariante', () => {
    const s = createWorld();
    const service = [
      serviceLocomotive(s.vehicles, serviceLines.freight),
      freightBaggage(s),
    ];
    const plans: PlannedFreightWagon[] = Array.from({ length: 3 }, (_, i) => ({
      spec: { classKey: 'hh', brakeCab: false },
      transportId: `holz-${i}`,
      amount: 30,
      operation: 'load',
    }));
    const result = brakeFreightPlan(s, plans, service, [], 200, rule);
    expect(result).toHaveLength(3);
    expect(
      result.map(({ transportId, amount }) => ({ transportId, amount })),
    ).toEqual(
      plans.map(({ transportId, amount }) => ({ transportId, amount })),
    );
    expect(result.some((p) => p.spec.classKey === 'hhcab')).toBe(true);
    const wagons = result.map((p, i) => ({
      ...wagon(p.spec.classKey, p.spec.brakeCab, `hh-${i}`),
      load: p.amount,
    }));
    expect(freightBrakeReport([...service, ...wagons], rule).safe).toBe(true);
  });

  it('erhöht den Bremsbedarf mit Ladungsmasse, Geschwindigkeit und Gefälle', () => {
    const v = wagon('omk', false);
    const empty = freightBrakeReport([v], rule);
    const loaded = freightBrakeReport([{ ...v, load: 15 }], rule);
    expect(loaded.requiredWeight).toBeGreaterThan(empty.requiredWeight);
    expect(
      freightBrakeReport([v], { ...rule, speedKmh: 50 }).requiredWeight,
    ).toBeGreaterThan(empty.requiredWeight);
    expect(
      freightBrakeReport([v], { ...rule, gradientPermille: 20 }).requiredWeight,
    ).toBeGreaterThan(empty.requiredWeight);
    expect(
      freightBrakeReport([{ ...v, load: 15 }], {
        ...rule,
        gradientPermille: 20,
      }).safe,
    ).toBe(false);
  });

  it('erkennt zu lange ungebremste Gruppen trotz genügend Bremsgewicht', () => {
    const unbraked = Array.from({ length: 5 }, (_, i) =>
      wagon('g', false, `u${i}`),
    );
    const braked = Array.from({ length: 10 }, (_, i) =>
      wagon('g', true, `b${i}`),
    );
    const blocked = freightBrakeReport([...braked, ...unbraked], rule);
    expect(blocked.brakeWeight).toBeGreaterThan(blocked.requiredWeight);
    expect(blocked.safe).toBe(false);
    const mixed = braked.flatMap((v, i) =>
      i < unbraked.length ? [v, unbraked[i]] : [v],
    );
    expect(freightBrakeReport(mixed, rule).safe).toBe(true);
  });

  it('tauscht nur Bremsvarianten und erhält Aufträge und Ladungsmengen ohne Füllwagen', () => {
    const source = createWorld();
    const service = [
      serviceLocomotive(source.vehicles, serviceLines.freight),
      freightBaggage(source),
    ];
    const planned: PlannedFreightWagon[] = Array.from(
      { length: 6 },
      (_, i) => ({
        spec: { classKey: 'g', brakeCab: false },
        transportId: `T${i}`,
        amount: 10,
        operation: 'unload',
      }),
    );
    const result = brakeFreightPlan(source, planned, service, [], 200, rule);
    expect(result).toHaveLength(planned.length);
    expect(result.some((p) => p.spec.brakeCab)).toBe(true);
    expect(
      result.map((p) => [
        p.transportId,
        p.amount,
        p.operation,
        p.spec.classKey,
      ]),
    ).toEqual(
      planned.map((p) => [
        p.transportId,
        p.amount,
        p.operation,
        p.spec.classKey,
      ]),
    );
    expect(planned.every((p) => !p.spec.brakeCab)).toBe(true);
  });

  it('besetzt die angerechneten Handbremsen nur bei sichtbarer Zugfahrt', () => {
    const s = freightBrakemanState(),
      c = s.consists[0];
    expect(freightBrakemen(s, c)).toEqual([
      freightBaggage(s).id,
      'bremser-omk',
    ]);
    c.movementMode = 'shunt';
    expect(freightBrakemen(s, c)).toEqual([]);
    c.movementMode = 'train';
    c.offstage = 'east';
    expect(freightBrakemen(s, c)).toEqual([]);
  });
});
