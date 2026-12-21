import { it, expect } from 'vitest';
import { westhafen } from '../../src/simulation/westhafen';
import { tick, applyCommand, FIXED_DT } from '../../src/simulation/engine';
import { occupancy } from '../../src/simulation/track';
import { scheduledDay } from '../../src/simulation/scheduled-plan';
import { dayEndBlockers } from '../../src/simulation/day-end';
import {
  SERVICE_END,
  SERVICE_START,
  DAY,
} from '../../src/simulation/service-day';

it('Westhafen fährt den Betriebstag einschließlich D 203 bis zum nächsten Dienstbeginn', () => {
  const s = westhafen();
  const runs = s.scheduledRuns!;
  s.paused = false;
  const seen = new Set<string>(),
    waits = new Set<string>(),
    finished = new Set<string>();
  const eastTracks = new Set<string>();
  const planned = scheduledDay(s).map((r) =>
    [r.service, r.number, r.exit].join(' '),
  );
  const steps = Math.ceil((SERVICE_END + 3600 - s.time) / FIXED_DT);
  for (let i = 0; i < steps; i++) {
    tick(s);
    if (i % 20) continue;
    if (i === (SERVICE_END - SERVICE_START) / FIXED_DT) {
      expect(dayEndBlockers(s)).toEqual(['Dg 6708 (Start 21:08 Uhr)']);
      const evening = structuredClone(s);
      applyCommand(evening, { type: 'endDay' });
      expect(evening.time).toBe(s.time);
      expect(evening.events.at(-1)?.message).toContain('Dg 6708');
    }
    const parts = occupancy(s);
    for (const a of parts) {
      const train = runs.find((r) => r.consistId === a.consistId);
      if (train) eastTracks.add(train.service + ' ' + a.edgeId);
      if (
        parts.some(
          (b) =>
            a.edgeId === b.edgeId &&
            a.consistId !== b.consistId &&
            a.low < b.high - 1e-6 &&
            a.high > b.low + 1e-6,
        )
      )
        throw Error([s.time, a.edgeId, a.consistId].join(' '));
    }
    for (const c of s.consists)
      if (c.status === 'Sicherungshalt') throw Error(c.id + ' ' + s.time);
    for (const r of runs) {
      const c = s.consists.find((c) => c.id === r.consistId)!;
      if (r.waitReason) waits.add(r.number + ' ' + r.waitReason);
      if (r.number === 203 && r.service === 'express') {
        for (const q of parts) if (q.consistId === c.id) seen.add(q.edgeId);
      }
      if (r.phase === 'outbound') {
        if (c.offstage !== r.exit) throw Error(String(r.number));
        finished.add(r.service + ' ' + r.number + ' ' + r.exit);
      }
    }
  }
  for (const key of [
    'goods gu',
    'goods p5m',
    'goods p5e',
    'passenger p5m',
    'passenger p5e',
    'express p1e',
    'express p2e',
  ])
    expect(eastTracks).toContain(key);
  expect([...waits]).toEqual([]);
  for (const train of planned) expect(finished).toContain(train);
  expect(runs.every((r) => r.phase === 'scheduled' && r.due >= DAY)).toBe(true);
  expect(s.timetable.entries).toHaveLength(finished.size);
  expect(seen).toContain('p2w');
  expect(finished).toContain('express 203 east-out');
  expect(seen).toContain('p2e');
  expect(seen).toContain('p2');
  expect(seen).not.toContain('p5e');
  expect(dayEndBlockers(s)).toEqual([]);
  expect(s.reservations).toHaveLength(0);
  expect(s.preparedRoutes).toHaveLength(0);
  expect(s.lineBlocks.flatMap((b) => b.trains)).toEqual([]);
  applyCommand(s, { type: 'endDay' });
  expect(s.time).toBe(DAY + SERVICE_START);
}, 420000);
