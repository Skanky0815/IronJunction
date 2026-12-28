import { idleDemand } from '../../src/simulation/demand-traffic';
import { loadingZone } from '../../src/simulation/loading-zones';
import { dayEndBlockers } from '../../src/simulation/day-end';
import { runUntil } from '../helpers/scenario';
import { expect, it } from 'vitest';
import { applyCommand } from '../../src/simulation/engine';
import { createGame } from '../../src/simulation/fixed-timetable';
import { SERVICE_END } from '../../src/simulation/service-day';
import { REGULAR_SERVICES } from '../../src/simulation/day-end-services';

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
