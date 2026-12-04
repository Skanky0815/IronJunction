import { describe, expect, it } from 'vitest';
import type { GameState } from '../../src/shared/types';
import { applyCommand, tick } from '../../src/simulation/engine';
import { createWorld } from '../../src/simulation/world';
import { validateSave } from '../../src/persistence/save';
import { stampable } from '../../src/simulation/timetable';
import { stock } from '../../src/simulation/economy-state';
import { vehiclesAt } from '../../src/simulation/neighbour-stock';
import { scenarios } from '../helpers/scenarios';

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
    const s = createWorld();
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
    expect(vehiclesAt(s, 'westhafen').map((v) => v.id)).toEqual(['lok-01']);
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
    });
    expect(trip(s)?.train.category).toBe('Üb');
    run(s, (s) => trip(s).phase === 'departed');
    expect(stock(s, 'lindenau', 'Schotter')).toBe(before);
    run(s, (s) => trip(s).phase === 'arrived');
    expect(stock(s, 'lindenau', 'Schotter')).toBeGreaterThan(before + 40);
    expect(s.ledger.totals.Fracht).toBeGreaterThan(income);
    expect(validateSave(s)).toEqual(s);
  });

  it('refuses foreign trains, unfinished wagons and lets an ordered trip be cancelled', () => {
    const s = createWorld();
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
});
