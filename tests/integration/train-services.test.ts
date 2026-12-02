import { describe, expect, it } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import { applyCommand } from '../../src/simulation/engine';
import { requestFreight } from '../../src/simulation/freight';
import { configurePassenger } from '../../src/simulation/passenger';
import { validateSave } from '../../src/persistence/save';
import { occupancy } from '../../src/simulation/track';
import { runCommands, runUntil } from '../helpers/scenario';
import { assignTrain } from '../../src/simulation/train-numbers';

const t11Freight = {
  id: 't11-90',
  model: 'Preußische T 11',
  number: 'K.P.E.V. T 11 · 7590',
};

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

describe('Zugleistungen mit zugeordneter Lok', () => {
  it('lässt die Übergabe ohne Codeänderung von einer freigegebenen T 11 fahren', () => {
    const s = clearWest();
    requestFreight(s, t11Freight);
    expect(s.freight!.locomotiveId).toBe('t11-90');
    expect(s.vehicles['g8-01']).toBeUndefined();
    expect(s.vehicles['t11-90'].model).toBe('Preußische T 11');
    runUntil(s, (s) => s.freight?.phase === 'arriving');
    const transfer = s.consists.find((c) => c.id === s.freight!.consistId)!;
    expect(transfer.train).toEqual({ number: 44002, category: 'Üb' });
    runUntil(s, (s) => s.freight?.phase === 'waiting');
    expect(transfer.train).toBeUndefined();
    const delivered = s.consists.find((c) =>
      c.vehicleIds.includes('zug-wagen-1'),
    )!;
    expect(delivered.vehicleIds).toHaveLength(6);
    expect(
      occupancy(s)
        .filter((o) => delivered.vehicleIds.includes(o.vehicleId))
        .every((o) => o.edgeId === 'g4'),
    ).toBe(true);
    expect(validateSave(structuredClone(s))).toEqual(s);
  });

  it('weist nicht freigegebene Lokbauarten ab', () => {
    const s = createWorld();
    expect(() =>
      requestFreight(s, { ...t11Freight, model: 'Preußische T 3' }),
    ).toThrow('T 3 ist für Üb-Leistungen nicht freigegeben.');
    expect(() =>
      configurePassenger(s, true, 1800, {
        id: 'g8-90',
        model: 'Preußische G 8.1',
        number: 'K.P.E.V. G 8.1 · 5190',
      }),
    ).toThrow('G 8.1 ist für P-Leistungen nicht freigegeben.');
    expect(s.freight).toBeUndefined();
    expect(s.passenger).toBeUndefined();
  });

  it('verwirft Spielstände mit unzulässiger Lokzuordnung', () => {
    const s = createWorld();
    configurePassenger(s, true, 1800);
    requestFreight(s);
    expect(validateSave(structuredClone(s))).toEqual(s);
    const wrongPassenger = structuredClone(s);
    wrongPassenger.passenger!.locomotiveId = 'g8-01';
    expect(() => validateSave(wrongPassenger)).toThrow();
    const wrongFreight = structuredClone(s);
    wrongFreight.vehicles['g8-01'].model = 'Preußische T 3';
    expect(() => validateSave(wrongFreight)).toThrow();
  });

  it('nummeriert Personenzüge nach Vorbild: westwärts gerade, Gegenzug ungerade', () => {
    const s = clearWest();
    configurePassenger(s, true, 60);
    const train = () =>
      s.consists.find((c) => c.id === s.passenger!.consistId)!.train;
    runUntil(s, (s) => s.passenger!.phase === 'boarding');
    expect(train()).toEqual({ number: 802, category: 'P' });
    expect(s.events.some((e) => e.message.startsWith('P 802: '))).toBe(true);
    expect(validateSave(structuredClone(s))).toEqual(s);
    runUntil(s, (s) => s.passenger!.completedVisits === 1);
    expect(train()).toBeUndefined();
    runUntil(s, (s) => s.passenger!.phase === 'boarding');
    expect(train()).toEqual({ number: 803, category: 'P' });
  });

  it('vergibt Übergabe-Paare und beginnt nach Mitternacht neu', () => {
    const s = createWorld();
    const c = s.consists[0];
    expect(assignTrain(s, c, 'freight', 'west').number).toBe(44002);
    expect(assignTrain(s, c, 'freight', 'east').number).toBe(44003);
    expect(assignTrain(s, c, 'freight', 'west').number).toBe(44004);
    s.time = (s.trainNumbers.day + 1) * 86400 + 60;
    expect(assignTrain(s, c, 'freight', 'east')).toEqual({
      number: 44001,
      category: 'Üb',
    });
    expect(assignTrain(s, c, 'passenger', 'west').number).toBe(802);
  });

  it('verwirft ungültige Zugnummern im Spielstand', () => {
    const s = createWorld();
    configurePassenger(s, true, 1800);
    const c = s.consists.find((c) => c.id === 'personenzug')!;
    c.train = { number: 802, category: 'P' };
    expect(validateSave(structuredClone(s))).toEqual(s);
    c.train = { number: 9000, category: 'P' };
    expect(() => validateSave(structuredClone(s))).toThrow('Zugnummer');
    c.train = { number: 802, category: 'X' as 'P' };
    expect(() => validateSave(structuredClone(s))).toThrow('Zugnummer');
    delete c.train;
    s.consists[0].train = { number: 802, category: 'P' };
    expect(() => validateSave(structuredClone(s))).toThrow('Zugnummer');
  });
});
