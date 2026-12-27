import { expect, it } from 'vitest';
import { startStation } from '../../src/simulation/district';
import { networkTrains } from '../../src/simulation/network-calls';

import { departureNumber } from '../../src/simulation/linked-plan';
import { scheduledDay } from '../../src/simulation/scheduled-plan';
import { validateSave } from '../../src/persistence/save';
import { tick } from '../../src/simulation/engine';
it('fährt Eichenfeld über einen vollständigen Dienst', () => {
  const s = startStation('eichenfeld');
  const plan = scheduledDay(s)
    .map((t) => departureNumber(s, t))
    .sort();
  expect(plan).toHaveLength(39);
  expect(scheduledDay(s).some((t) => t.service === 'goods')).toBe(false);
  expect(plan).toContain(1003);
  expect(plan).toContain(1027);
  expect(
    networkTrains(s).some((train) =>
      train.calls.some((call) => call.id === 'eichenfeld'),
    ),
  ).toBe(true);
  validateSave(JSON.parse(JSON.stringify(s)));
  s.paused = false;
  for (let i = 0; i < 14 * 3600 * 20 && s.time < 22 * 3600; i++) tick(s);

  expect(s.scheduledRuns!.map((t) => t.waitReason).filter(Boolean)).toEqual([]);
  expect(s.timetable.entries.map((t) => t.number).sort()).toEqual(
    [...plan, 6802].sort(),
  );
  expect(s.reservations).toHaveLength(0);
  expect(s.lineBlocks.flatMap((l) => l.trains)).toHaveLength(0);
  validateSave(JSON.parse(JSON.stringify(s)));
}, 240000);
