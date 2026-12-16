import { parkShunterInShed } from '../../src/simulation/fixed-timetable';
import { describe, expect, it } from 'vitest';
import { loadingWorld } from '../../src/test-levels/loading-world';
import { applyCommand } from '../../src/simulation/engine';
import { requestFreight } from '../../src/simulation/freight';
import { finishedLocomotive } from '../../src/simulation/finished-vehicles';
import {
  classesFor,
  locomotiveClasses,
} from '../../src/simulation/locomotive-classes';
import {
  assignLocomotive,
  classAssignment,
} from '../../src/simulation/locomotive-assignment';
import {
  isTrainCategory,
  trainCategories,
} from '../../src/simulation/train-categories';
import { validateSave } from '../../src/persistence/save';
import { runUntil } from '../helpers/scenario';

function clearWest() {
  const s = loadingWorld();
  parkShunterInShed(s);
  applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
  return s;
}

const shorts = (category: Parameters<typeof classesFor>[0]) =>
  classesFor(category).map((c) => c.short);

describe('Lokbauarten', () => {
  it('führen vollständige Daten und gültige Gattungen', () => {
    expect(locomotiveClasses.length).toBeGreaterThan(0);
    for (const field of ['key', 'model'] as const) {
      expect(new Set(locomotiveClasses.map((c) => c[field])).size).toBe(
        locomotiveClasses.length,
      );
    }
    for (const c of locomotiveClasses) {
      for (const value of [c.length, c.weight, c.power, c.maxSpeed])
        expect(value, c.model).toBeGreaterThan(0);
      expect(c.categories.every(isTrainCategory), c.model).toBe(true);
      expect(c.since, c.model).toBeGreaterThanOrEqual(1870);
      expect(c.afterPeriod, c.model).toBe(c.since > 1920);
      if (c.categories.length) expect(c.tractiveEffort, c.model).not.toBeNull();
    }
  });

  it.each(Object.keys(trainCategories).filter(isTrainCategory))(
    'bietet für %s genau die fertig modellierten und zugeordneten Lokbauarten an',
    (category) => {
      const expected = locomotiveClasses.filter(
        (c) => finishedLocomotive(c) && c.categories.includes(category),
      );
      expect(classesFor(category)).toEqual(expected);
    },
  );

  it.each(locomotiveClasses.filter((c) => c.categories.includes('P')))(
    'richtet den Personenzug mit $model nur bei fertigem Modell ein',
    (c) => {
      const s = clearWest();
      const fleet = Object.keys(s.vehicles);
      applyCommand(s, {
        type: 'passengerSchedule',
        enabled: true,
        interval: 1800,
        locomotiveModel: c.model,
      });
      if (finishedLocomotive(c)) {
        expect(s.vehicles[s.passenger!.locomotiveId].model).toBe(c.model);
        expect(validateSave(structuredClone(s))).toEqual(s);
        return;
      }
      expect(s.passenger).toBeUndefined();
      expect(Object.keys(s.vehicles)).toEqual(fleet);
      expect(s.events.at(-1)?.message).toContain('nicht freigegeben');
    },
  );

  it('hält die G 10 den Durchgangs- und Militärsonderzügen vor', () => {
    const s = clearWest();
    applyCommand(s, {
      type: 'requestFreight',
      locomotiveModel: 'Preußische G 10',
    });
    expect(s.freight).toBeUndefined();
    expect(s.events.at(-1)?.message).toContain('nicht freigegeben');
  });

  it('setzt die T 16.1 vor einer Übergabe ein und erlaubt Lokzüge', () => {
    const s = loadingWorld();
    const locomotiveModel = 'Preußische T 16.1';
    applyCommand(s, { type: 'requestFreight', locomotiveModel });
    expect(s.freight?.locomotiveId).toBe('t161-01');
    expect(s.vehicles['t161-01']).toMatchObject({
      model: locomotiveModel,
      maxSpeed: 40,
      tractiveEffort: 172,
    });
    expect(shorts('Lz')).toContain('T 16.1');
    expect(validateSave(structuredClone(s))).toEqual(s);
  });

  it('vergibt eigene Nummern, wenn zwei Leistungen dieselbe Bauart fahren', () => {
    const s = loadingWorld();
    applyCommand(s, {
      type: 'passengerSchedule',
      enabled: true,
      interval: 1800,
      locomotiveModel: 'Preußische T 11',
    });
    expect(classAssignment(s, 'Preußische T 11')).toEqual({
      id: 't11-02',
      model: 'Preußische T 11',
      number: 'T 11 · 7511',
    });
    applyCommand(s, {
      type: 'requestFreight',
      locomotiveModel: 'Preußische T 11',
    });
    expect(s.freight!.locomotiveId).toBe('t11-02');
    expect(validateSave(structuredClone(s))).toEqual(s);
  });

  it('weist eine nicht freigegebene Bauart für die Übergabe ab', () => {
    const s = loadingWorld();
    expect(() =>
      requestFreight(s, classAssignment(s, 'Preußische P 8')),
    ).toThrow('P 8 ist für Üb-Leistungen nicht freigegeben.');
  });

  it('wechselt die Lok nur zwischen zwei Fahrten', () => {
    const s = clearWest();
    applyCommand(s, {
      type: 'passengerSchedule',
      enabled: true,
      interval: 600,
    });
    runUntil(s, (s) => s.passenger!.phase === 'boarding');
    expect(() => assignLocomotive(s, 'passenger', 'Preußische P 8')).toThrow(
      'zwischen zwei Fahrten',
    );
    runUntil(s, (s) => s.passenger!.completedVisits === 1);
    const count = Object.keys(s.vehicles).length;
    expect(() => assignLocomotive(s, 'passenger', 'Preußische G 3')).toThrow(
      'nicht freigegeben',
    );
    expect(s.vehicles['t11-01']).toBeDefined();
    expect(Object.keys(s.vehicles)).toHaveLength(count);
    const train = s.consists.find((c) => c.id === 'personenzug')!;
    expect(train.vehicleIds[0]).toBe('t11-01');
    expect(validateSave(structuredClone(s))).toEqual(s);
    runUntil(s, (s) => s.passenger!.phase === 'boarding');
    expect(s.passenger!.stops).toBe(2);
  });
});
