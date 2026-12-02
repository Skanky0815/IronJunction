import { describe, expect, it } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import { applyCommand } from '../../src/simulation/engine';
import { requestFreight } from '../../src/simulation/freight';
import {
  classesFor,
  locomotiveClasses,
} from '../../src/simulation/locomotive-classes';
import {
  assignLocomotive,
  classAssignment,
} from '../../src/simulation/locomotive-assignment';
import { isTrainCategory } from '../../src/simulation/train-categories';
import { validateSave } from '../../src/persistence/save';
import { runCommands, runUntil } from '../helpers/scenario';

function clearWest() {
  const s = createWorld();
  runCommands(s, [
    { type: 'reverse', consistId: 'c1' },
    { type: 'switch', switchId: 'W07' },
    {
      type: 'move',
      consistId: 'c1',
      edgeId: 'depot',
      distance: s.network.edges.depot.geometry.length - 20,
    },
  ]);
  runUntil(s, (s) => s.consists[0].target === null);
  applyCommand(s, { type: 'releaseRoute', routeId: 'F-c1' });
  applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
  return s;
}

const shorts = (category: Parameters<typeof classesFor>[0]) =>
  classesFor(category).map((c) => c.short);

describe('Lokbauarten', () => {
  it('führen vollständige Daten und gültige Gattungen', () => {
    expect(locomotiveClasses).toHaveLength(69);
    expect(new Set(locomotiveClasses.map((c) => c.key)).size).toBe(69);
    expect(
      locomotiveClasses.filter((c) => c.categories.length).map((c) => c.short),
    ).toEqual(['P 8', 'G 7.1', 'G 8.1', 'G 10', 'T 3', 'T 9.3', 'T 11']);
    expect(
      locomotiveClasses.filter((c) => c.afterPeriod).map((c) => c.short),
    ).toEqual(['P 10', 'T 20']);
    for (const c of locomotiveClasses) {
      for (const value of [c.length, c.weight, c.power, c.maxSpeed])
        expect(value).toBeGreaterThan(0);
      expect(c.categories.every(isTrainCategory)).toBe(true);
      expect(c.since).toBeGreaterThanOrEqual(1870);
      if (c.categories.length) expect(c.tractiveEffort).not.toBeNull();
    }
    expect(shorts('P')).toEqual(['P 8', 'T 9.3', 'T 11']);
    expect(shorts('Üb')).toEqual(['G 7.1', 'G 8.1', 'G 10', 'T 9.3', 'T 11']);
  });

  it('setzt eine P 8 für Personenzüge ein', () => {
    const s = clearWest();
    applyCommand(s, {
      type: 'passengerSchedule',
      enabled: true,
      interval: 1800,
      locomotiveModel: 'Preußische P 8',
    });
    expect(s.passenger!.locomotiveId).toBe('p8-01');
    expect(s.vehicles['p8-01'].number).toBe('K.P.E.V. P 8 · 2401');
    runUntil(s, (s) => s.passenger!.phase === 'boarding');
    expect(validateSave(structuredClone(s))).toEqual(s);
  });

  it('fährt die Übergabe mit einer G 10', () => {
    const s = clearWest();
    applyCommand(s, {
      type: 'requestFreight',
      locomotiveModel: 'Preußische G 10',
    });
    expect(s.freight!.locomotiveId).toBe('g10-01');
    runUntil(s, (s) => s.freight!.phase === 'waiting');
    expect(validateSave(structuredClone(s))).toEqual(s);
  });

  it('vergibt eigene Nummern, wenn zwei Leistungen dieselbe Bauart fahren', () => {
    const s = createWorld();
    applyCommand(s, {
      type: 'passengerSchedule',
      enabled: true,
      interval: 1800,
      locomotiveModel: 'Preußische T 11',
    });
    expect(classAssignment(s, 'Preußische T 11')).toEqual({
      id: 't11-02',
      model: 'Preußische T 11',
      number: 'K.P.E.V. T 11 · 7511',
    });
    applyCommand(s, {
      type: 'requestFreight',
      locomotiveModel: 'Preußische T 11',
    });
    expect(s.freight!.locomotiveId).toBe('t11-02');
    expect(validateSave(structuredClone(s))).toEqual(s);
  });

  it('weist eine nicht freigegebene Bauart für die Übergabe ab', () => {
    const s = createWorld();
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
    expect(() => assignLocomotive(s, 'passenger', 'Preußische T 9.3')).toThrow(
      'zwischen zwei Fahrten',
    );
    runUntil(s, (s) => s.passenger!.completedVisits === 1);
    const count = Object.keys(s.vehicles).length;
    assignLocomotive(s, 'passenger', 'Preußische T 9.3');
    expect(s.vehicles['t11-01']).toBeUndefined();
    expect(Object.keys(s.vehicles)).toHaveLength(count);
    const train = s.consists.find((c) => c.id === 'personenzug')!;
    expect(train.vehicleIds[0]).toBe('t93-01');
    expect(validateSave(structuredClone(s))).toEqual(s);
    runUntil(s, (s) => s.passenger!.phase === 'boarding');
    expect(s.passenger!.stops).toBe(2);
  });
});
