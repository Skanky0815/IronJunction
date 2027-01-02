import { automaticConsist } from '../../src/simulation/freight';
import {
  returnFormation,
  transferFormation,
} from '../../src/simulation/transfer-formation';
import { describe, expect, it } from 'vitest';
import type { GameState } from '../../src/shared/types';
import { applyCommand, tick } from '../../src/simulation/engine';
import { loadingWorld } from '../../src/test-levels/loading-world';
import { validateSave } from '../../src/persistence/save';
import { stampable } from '../../src/simulation/timetable';
import { stock } from '../../src/simulation/economy-state';
import { vehiclesAt } from '../../src/simulation/neighbour-stock';
import { scenarios } from '../helpers/scenarios';
import { createGame } from '../../src/simulation/fixed-timetable';

function run(s: GameState, until: (s: GameState) => boolean, limit = 80000) {
  for (let i = 0; i < limit && !until(s); i++) tick(s);
}

function trip(s: GameState) {
  return s.transfers.trips[0];
}

function lok(s: GameState) {
  return s.consists.find((c) => c.vehicleIds.includes('lok-01'))!;
}

describe('Eigene Übergabe zum Nachbarbahnhof', () => {
  it('runs a light engine to Westhafen with its own train number and register entry', () => {
    const s = loadingWorld();
    applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
    applyCommand(s, {
      type: 'departTransfer',
      consistId: 'c1',
      neighbourId: 'westhafen',
    });
    expect(trip(s)).toMatchObject({
      phase: 'ordered',
      train: { category: 'Lz' },
    });
    expect(lok(s).movementMode).toBe('train');
    expect(automaticConsist(s, lok(s))).toBe(true);
    const entry = () =>
      s.timetable.entries.find((e) => e.number === trip(s).train.number)!;
    expect(entry().departure).toBeNull();
    run(s, (s) => trip(s).phase !== 'ordered');
    expect(trip(s).phase).toBe('departed');
    expect(lok(s).offstage).toBe('west');
    expect(entry().departure).not.toBeNull();
    expect(stampable(s, entry())).toBe(true);
    expect(validateSave(s)).toEqual(s);
    run(s, (s) => trip(s).phase === 'arrived');
    const vehicles = vehiclesAt(s, 'westhafen');
    expect(vehicles.map((v) => v.id)).toContain('lok-01');
    const fish = vehicles.find((v) => v.model === 'Nm · Kühlwagen')!;
    expect(fish).toMatchObject({ cargo: 'Seefisch', load: 15, brakeCab: true });
    expect(s.orders.find((o) => o.vehicleId === fish.id)).toMatchObject({
      from: 'westhafen',
      to: 'goodsShed',
      site: 'goodsShed',
      operation: 'unload',
    });
    expect(validateSave(s)).toEqual(s);
  });

  it('books the load only when the train arrives at Lindenau', () => {
    const s = scenarios.t3WithLoadedWagonsAtGravelWorks();
    applyCommand(s, {
      type: 'driveTo',
      consistId: lok(s).id,
      edgeId: 'g3',
      distance: 300,
    });
    run(
      s,
      (s) => !lok(s).journey && lok(s).speed === 0 && lok(s).target === null,
    );
    const before = stock(s, 'lindenau', 'Schotter');
    const income = s.ledger.totals.Fracht;
    applyCommand(s, {
      type: 'departTransfer',
      consistId: lok(s).id,
      neighbourId: 'lindenau',
      formation: {
        ...transferFormation(s, lok(s), 'lindenau'),
        acceptViolations: true,
      },
    });
    expect(trip(s)?.train.category).toBe('Üb');
    expect(
      s.ledger.entries.filter((e) =>
        e.ref?.startsWith(`zugbildung:${trip(s).id}:`),
      ),
    ).toHaveLength(0);
    run(s, (s) => trip(s).phase === 'departed');
    const fee = transferFormation(
      s,
      lok(s),
      'lindenau',
      trip(s).formation.brakemen,
    ).fine;
    expect(
      s.ledger.entries.filter((e) =>
        e.ref?.startsWith(`zugbildung:${trip(s).id}:`),
      ),
    ).toMatchObject([{ amount: -fee }]);
    expect(validateSave(s)).toEqual(s);
    expect(stock(s, 'lindenau', 'Schotter')).toBe(before);
    run(s, (s) => trip(s).phase === 'arrived');
    expect(stock(s, 'lindenau', 'Schotter')).toBeGreaterThan(before + 40);
    expect(s.ledger.totals.Fracht).toBeGreaterThan(income);
    expect(validateSave(s)).toEqual(s);
  });

  it('refuses foreign trains, unfinished wagons and lets an ordered trip be cancelled', () => {
    const s = loadingWorld();
    applyCommand(s, {
      type: 'departTransfer',
      consistId: 'c2',
      neighbourId: 'lindenau',
    });
    expect(s.events.at(-1)?.message).toContain('eigenen Lok');
    applyCommand(s, {
      type: 'departTransfer',
      consistId: 'c1',
      neighbourId: 'lindenau',
    });
    expect(trip(s).phase).toBe('ordered');
    applyCommand(s, { type: 'cancelTransfer', locomotiveId: 'lok-01' });
    expect(s.transfers.trips).toHaveLength(0);
    expect(lok(s).train).toBeUndefined();
    expect(validateSave(s)).toEqual(s);
  });

  it('brings the engine back from Westhafen into a station track and hands it over', () => {
    const s = loadingWorld();
    applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
    applyCommand(s, {
      type: 'departTransfer',
      consistId: 'c1',
      neighbourId: 'westhafen',
    });
    run(s, (s) => trip(s)?.phase === 'arrived');
    applyCommand(s, {
      type: 'returnTransfer',
      locomotiveId: 'lok-01',
      wagonIds: [],
    });
    expect(trip(s)).toMatchObject({
      phase: 'returning',
      train: { category: 'Lz' },
    });
    const number = trip(s).train.number;
    expect(validateSave(s)).toEqual(s);
    run(s, (s) => trip(s)?.phase !== 'returning');
    expect(trip(s).phase).toBe('entering');
    expect(lok(s).offstage).toBeUndefined();
    expect(validateSave(s)).toEqual(s);
    run(s, (s) => !s.transfers.trips.length);
    expect(lok(s).train).toBeUndefined();
    expect(lok(s).status).toBe('Ziel erreicht');
    expect(s.events.at(-1)?.message).toMatch(/^Bin auf .* eingefahren/);
    const entry = s.timetable.entries.find((e) => e.number === number)!;
    expect(entry.arrival).not.toBeNull();
    expect(stampable(s, entry)).toBe(true);
    expect(validateSave(s)).toEqual(s);
  });

  it('takes wagons loaded at Lindenau home and leaves the others there', () => {
    const s = scenarios.t3WithLoadedWagonsAtGravelWorks();
    applyCommand(s, {
      type: 'driveTo',
      consistId: lok(s).id,
      edgeId: 'g3',
      distance: 300,
    });
    run(
      s,
      (s) => !lok(s).journey && lok(s).speed === 0 && lok(s).target === null,
    );
    applyCommand(s, {
      type: 'departTransfer',
      consistId: lok(s).id,
      neighbourId: 'lindenau',
      formation: {
        ...transferFormation(s, lok(s), 'lindenau'),
        acceptViolations: true,
      },
    });
    run(s, (s) => trip(s).phase === 'arrived');
    const loaded = vehiclesAt(s, 'lindenau').filter((v) => v.load > 0);
    expect(loaded.length).toBeGreaterThan(0);
    const take = loaded.slice(0, 1).map((v) => v.id);
    applyCommand(s, {
      type: 'returnTransfer',
      locomotiveId: 'lok-01',
      wagonIds: take,
      formation: {
        ...returnFormation(s, trip(s), take),
        acceptViolations: true,
      },
    });
    expect(lok(s).vehicleIds).toEqual(['lok-01', ...take]);
    expect(vehiclesAt(s, 'lindenau').length).toBeGreaterThan(0);
    expect(validateSave(s)).toEqual(s);
    run(s, (s) => !s.transfers.trips.length);
    expect(lok(s).offstage).toBeUndefined();
    expect(s.vehicles[take[0]].load).toBeGreaterThan(0);
    expect(validateSave(s)).toEqual(s);
  });

  it('keeps the timetable running on a round trip', { timeout: 180000 }, () => {
    const s = createGame();
    delete s.expressGoods;
    applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
    applyCommand(s, {
      type: 'driveTo',
      consistId: lok(s).id,
      edgeId: 'west',
      distance: 60,
    });
    run(
      s,
      (s) => !lok(s).journey && lok(s).speed === 0 && lok(s).target === null,
    );
    applyCommand(s, {
      type: 'departTransfer',
      consistId: lok(s).id,
      neighbourId: 'westhafen',
    });
    const latest = () =>
      Math.max(
        0,
        ...s.timetable.entries
          .filter((e) => e.service === 'passenger')
          .map((e) => e.departure ?? 0),
      );
    const atDeparture = latest();
    run(s, (s) => trip(s)?.phase === 'arrived', 200000);
    expect(trip(s).phase).toBe('arrived');
    applyCommand(s, {
      type: 'returnTransfer',
      locomotiveId: 'lok-01',
      wagonIds: [],
    });
    run(s, (s) => !s.transfers.trips.length, 200000);
    expect(s.transfers.trips).toHaveLength(0);
    applyCommand(s, {
      type: 'driveTo',
      consistId: lok(s).id,
      edgeId: 'g4',
      distance: 300,
    });
    const before = latest();
    expect(before).toBeGreaterThan(atDeparture + 3600);
    run(
      s,
      () => {
        const shunter = lok(s);
        return latest() > before && !shunter.journey && shunter.target === null;
      },
      2 * 3600 * 20,
    );
    expect(latest()).toBeGreaterThan(before);
    expect(lok(s).path.at(-1)?.edgeId).toBe('g4');
    expect(validateSave(s)).toEqual(s);
  });
});
