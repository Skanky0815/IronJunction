import { applyCommand } from '../../src/simulation/engine';
import { createGame } from '../../src/simulation/fixed-timetable';
import { initialLedger } from '../../src/simulation/ledger';
import { occupancy } from '../../src/simulation/track';
import { describe, expect, it } from 'vitest';
import { passengerCrossingGameSetup } from '../../src/review/passenger-crossing-game-setup';
import { runUntil } from '../helpers/scenario';
import { validateSave } from '../../src/persistence/save';

describe('Zugkreuzung mit zwei Personenverbänden', () => {
  it('lets both trains depart in opposite directions and keeps every vehicle', () => {
    const s = passengerCrossingGameSetup();
    const before = Object.keys(s.vehicles).sort();
    s.paused = false;
    runUntil(
      s,
      (state) =>
        state.passenger!.completedVisits === 1 &&
        state.counterPassenger!.completedVisits === 1,
      12000,
    );
    expect(s.passenger!.phase).toBe('scheduled');
    expect(s.counterPassenger!.phase).toBe('scheduled');
    expect(Object.keys(s.vehicles).sort()).toEqual(before);
    expect(s.events.some((e) => e.message.includes('Sicherungshalt'))).toBe(
      false,
    );
    expect(validateSave(s)).toEqual(s);
  });
});

it.each([36900, 58500])(
  'runs the scheduled crossing offered at %s through the normal entry and exit commands',
  (due) => {
    const s = createGame();
    applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
    s.time = due;
    s.ledger = initialLedger();
    s.passenger!.nextDue = due;
    s.counterPassenger!.nextDue = due;
    for (const id of ['express', 'rapid', 'goods', 'special'] as const)
      s[id]!.enabled = false;
    runUntil(
      s,
      (state) =>
        state.passenger!.phase === 'boarding' &&
        ['boarding', 'departing'].includes(state.counterPassenger!.phase),
      40000,
    );
    const positions = occupancy(s);
    for (const p of [s.passenger!, s.counterPassenger!])
      expect(
        positions
          .filter((o) => o.consistId === p.consistId)
          .every(
            (o) => o.edgeId === (p.direction === 'eastbound' ? 'g0' : 'g1'),
          ),
      ).toBe(true);
    expect(s.passenger!.direction).not.toBe(s.counterPassenger!.direction);
    expect(validateSave(s)).toEqual(s);
    runUntil(
      s,
      (state) =>
        state.passenger!.completedVisits === 1 &&
        state.counterPassenger!.completedVisits === 1,
      20000,
    );
    expect(s.timetable.entries.filter((e) => e.category === 'P')).toHaveLength(
      2,
    );
    expect(
      s.timetable.entries.every(
        (e) => e.arrival !== null && e.departure !== null,
      ),
    ).toBe(true);
    expect(validateSave(s)).toEqual(s);
  },
);
