import { idleDemand } from '../../src/simulation/demand-traffic';
import { loadingZone } from '../../src/simulation/loading-zones';
import { dayEndBlockers } from '../../src/simulation/day-end';
import { runUntil } from '../helpers/scenario';
import { expect, it } from 'vitest';
import { applyCommand, tick } from '../../src/simulation/engine';
import { createGame } from '../../src/simulation/fixed-timetable';
import { SERVICE_END } from '../../src/simulation/service-day';
import { REGULAR_SERVICES } from '../../src/simulation/day-end-services';
import { occupancy } from '../../src/simulation/track';
import { validateSave } from '../../src/persistence/save';
import { previewProblems } from '../helpers/timetable-preview';

it('wickelt den regulären Betriebstag ohne manuelle Eingriffe ab', () => {
  const s = createGame();
  delete s.expressGoods;
  applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
  const vehicles = Object.keys(s.vehicles).filter((id) => id !== 'p8-01');
  expect(s.express!.locomotiveId).toBe('p8-01');
  for (
    let step = 0;
    s.time < SERVICE_END + 3600 && step < 15 * 3600 * 20;
    step++
  ) {
    tick(s);
    if (step % 200) continue;
    if (step % 1200 === 0) {
      const preview = previewProblems(s);
      expect(preview).toEqual({ ...preview, phantoms: [], gaps: [] });
    }
    const parts = occupancy(s);
    for (const [i, a] of parts.entries())
      for (const b of parts.slice(i + 1))
        if (
          a.edgeId === b.edgeId &&
          a.consistId !== b.consistId &&
          Math.min(a.high, b.high) > Math.max(a.low, b.low) + 1e-6
        )
          throw Error([s.time, a.edgeId, a.consistId, b.consistId].join(' '));
  }
  expect(s.time).toBeGreaterThanOrEqual(SERVICE_END + 3600);
  const served = s.timetable.entries.filter((e) => e.arrival !== null);
  expect(served.filter((e) => e.departure === null)).toEqual([]);
  for (const key of REGULAR_SERVICES) {
    const service = s[key]!;
    expect(service.phase, key).toBe('scheduled');
    expect(service.completedVisits, key).toBeGreaterThan(0);
    expect(service.completedVisits, key).toBe(service.visit);
    if (key === 'goods') {
      expect(service.completedVisits).toBe(1);
      expect(idleDemand(s, service.consistId)).toBe(true);
    } else expect(service.nextDue, key).toBeGreaterThanOrEqual(SERVICE_END);
  }
  expect(s.passenger!.completedVisits).toBeGreaterThanOrEqual(18);
  expect(s.counterPassenger!.completedVisits).toBe(2);
  expect(served).toHaveLength(
    REGULAR_SERVICES.reduce((sum, key) => sum + s[key]!.completedVisits, 0),
  );
  const lastEngine = s.express!.completedVisits % 2 === 0 ? 't18-01' : 'p8-01';
  expect(s.express!.locomotiveId).toBe(lastEngine);
  const expected = [...vehicles, lastEngine].sort();
  expect(Object.keys(s.vehicles).sort()).toEqual(expected);
  expect(s.consists.flatMap((c) => c.vehicleIds).sort()).toEqual(expected);
  expect(s.reservations).toHaveLength(0);
  expect(validateSave(s)).toEqual(s);
}, 240000);

it('löst den Rückstau nach später Räumung der Durchfahrt ohne Noträumung auf', () => {
  const s = createGame();
  applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
  runUntil(s, (state) => state.time >= 11 * 3600, 217000);
  expect(s.expressGoods?.phase).toBe('detached');
  const wagon = s.consists.find((c) =>
    c.vehicleIds.includes(s.expressGoods!.vehicleId),
  )!;
  const zone = loadingZone(s.network, 'goodsShed');
  wagon.path = [{ edgeId: 'goodsShed', direction: 1 }];
  wagon.head = (zone.low + zone.high) / 2;
  runUntil(s, (state) => state.time >= SERVICE_END + 3600, 793000);
  for (const key of REGULAR_SERVICES) {
    const train = s[key]!;
    expect(train.phase, key).toBe('scheduled');
    expect(train.completedVisits, key).toBeGreaterThan(0);
    if (key === 'goods') {
      expect(train.completedVisits).toBe(1);
      expect(idleDemand(s, train.consistId)).toBe(true);
    } else expect(train.nextDue, key).toBeGreaterThanOrEqual(SERVICE_END);
  }
  expect(dayEndBlockers(s)).toEqual([]);
  expect(s.reservations).toHaveLength(0);
  expect(s.lineBlocks.flatMap((line) => line.trains)).toEqual([]);
}, 360000);
