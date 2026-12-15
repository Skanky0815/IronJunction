import { applyCommand } from '../../src/simulation/engine';
import { createGame } from '../../src/simulation/fixed-timetable';
import { initialLedger } from '../../src/simulation/ledger';
import { expect, it } from 'vitest';
import { runUntil } from '../helpers/scenario';

it('departs the counter train after its dwell even when the other passenger train is late', () => {
  const s = createGame();
  applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
  s.time = 36900;
  s.ledger = initialLedger();
  s.passenger!.nextDue = 36900 + 2400;
  s.counterPassenger!.nextDue = 36900;
  for (const id of ['express', 'rapid', 'goods', 'special'] as const)
    s[id]!.enabled = false;
  runUntil(s, (state) => state.counterPassenger!.phase === 'boarding', 20000);
  runUntil(s, (state) => state.counterPassenger!.phase === 'departing', 4000);
  expect(s.passenger!.stops).toBe(0);
  expect(s.time).toBeLessThan(36900 + 2400);
  expect(s.counterPassenger!.waitReason).not.toContain('Zugkreuzung');
});
