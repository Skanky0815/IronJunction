import { upcomingTrains } from '../../src/simulation/timetable-preview';
import { expect, it } from 'vitest';
import { linkedPairs, selectPair } from '../../src/levels/network/linked-pair';
import {
  linkedSession,
  stepSession,
  restartStation,
} from '../helpers/linked-session';
import { globalId } from '../../src/linked/vehicle-ids';
import { linkedArrivals } from '../../src/simulation/linked-trip';
import { ownLocomotive } from '../../src/simulation/transfer-depart';
import { transferFormation } from '../../src/simulation/transfer-formation';
import { applyCommand } from '../../src/simulation/engine';
import { acceptAll, misplaced, stationOf } from '../helpers/linked';
import { occupancy } from '../../src/simulation/track';
import { dispatchDue } from '../../src/simulation/run-entry';
import { dayEndStatus } from '../../src/simulation/day-end';
import { nextDispatch } from '../../src/simulation/special-trains';
import { DAY, SERVICE_END } from '../../src/simulation/service-day';
import { announceTrain } from '../../src/simulation/timetable';

it('ermittelt echte Bahnhofsgleise für alle eingehenden Übergaben', () => {
  for (const pair of linkedPairs()) {
    for (const st of linkedSession(undefined, pair).stations) {
      const tracks = linkedArrivals(st.state, st.partner);
      expect(tracks.length, st.id + ' aus ' + st.partner).toBeGreaterThan(0);
      for (const id of tracks) {
        expect(st.state.network.edges[id].shuntOnly).not.toBe(true);
        expect(st.state.network.lines.some((l) => l.edges.includes(id))).toBe(
          false,
        );
      }
    }
  }
});

it.each([
  ['falkenried', 'westhafen', 'g4'],
  ['westhafen', 'falkenried', 'g4'],
  ['falkenried', 'lindenau', 'g4'],
  ['lindenau', 'falkenried', 'L1'],
  ['lindenau', 'kleinwalde', 'L2'],
  ['kleinwalde', 'lindenau', 'platform'],
  ['westhafen', 'rosenburg', 'g4'],
  ['rosenburg', 'westhafen', 'R1'],
  ['rosenburg', 'lindenau', 'R2'],
  ['lindenau', 'rosenburg', 'L1'],
])(
  'übergibt eine Lok von %s an %s bei freiem Fahrweg',
  (from, to, edgeId) => {
    const game = linkedSession(undefined, selectPair(from, to));
    for (const st of game.stations)
      applyCommand(st.state, { type: 'interlockingMode', mode: 'automatic' });
    const s = stationOf(game, from).state;
    const target = stationOf(game, to).state;
    const c = s.consists.find((c) => !c.offstage && ownLocomotive(s, c))!;
    if (to === 'kleinwalde') {
      const pmg = target.consists.find((x) => x.id === 'c1')!;
      pmg.path = [{ edgeId: 'loop', direction: 1 }];
      pmg.head = 128;
    }
    if (from === 'kleinwalde') {
      s.consists.push({
        ...structuredClone(c),
        id: 'park',
        path: [{ edgeId: 'loop', direction: 1 }],
        head: 100,
        vehicleIds: c.vehicleIds.splice(1),
      });
      applyCommand(s, { type: 'signal', signalId: 'P', enabled: true });
    }
    const vehicle = globalId(c.vehicleIds[0], from);
    expect(occupancy(s).some((p) => p.edgeId === edgeId)).toBe(false);
    c.path = [{ edgeId, direction: 1 }];
    c.head = s.network.edges[edgeId].geometry.length / 2;
    applyCommand(s, {
      type: 'departTransfer',
      consistId: c.id,
      neighbourId: to,
      formation: { ...transferFormation(s, c, to), acceptViolations: true },
    });
    expect(s.transfers.trips).toHaveLength(1);
    for (let i = 0; i < 44000; i++) {
      acceptAll(game);
      stepSession(game);
      if (target.vehicles[vehicle] && !target.transfers.trips.length) break;
    }
    expect(game.office.transfers[0]?.phase).toBe('entered');
    expect(target.transfers.trips).toHaveLength(0);
    const part = occupancy(target).find((p) => p.vehicleId === vehicle);
    expect(linkedArrivals(target, from)).toContain(part?.edgeId);
    expect(misplaced(game, [vehicle])).toEqual([]);
  },
  45000,
);

it('behält verspätete Trassen samt Zugnummer über Mitternacht und trennt den Folgetag', () => {
  const game = linkedSession(undefined, selectPair('falkenried', 'westhafen'));
  const s = stationOf(game, 'falkenried').state;
  const t = s.passenger!;
  const c = s.consists.find((x) => x.id === t.consistId)!;
  const first = t.nextDue;
  s.time = DAY + 120;
  t.nextDue = SERVICE_END - 2700;
  expect(dispatchDue(s, t)).toBe(true);
  expect(nextDispatch(s, 'passenger', t)).toBe(t.nextDue + t.interval);
  t.nextDue += t.interval;
  expect(announceTrain(s, 'passenger', c, 'east', t.nextDue).number).toBe(827);
  expect(dayEndStatus(s).pending.some((label) => label.includes('827'))).toBe(
    true,
  );
  t.nextDue = nextDispatch(s, 'passenger', t);
  expect(t.nextDue).toBe(DAY + first);
  expect(dispatchDue(s, t)).toBe(false);
  expect(dayEndStatus(s).pending.some((label) => label.includes('827'))).toBe(
    false,
  );
});

it('verteilt vollständige Zugpaare auf getrennte Garnituren und hält die Vorschau beim Wiederbeitritt stabil', () => {
  const game = linkedSession(undefined, selectPair('falkenried', 'westhafen'));
  const s = restartStation(game, 'falkenried').state;
  const first = s.passenger!;
  const second = s.linked!.reliefs![0];
  const runs = [first, second];
  const sets = runs.map(
    (r) => s.consists.find((c) => c.id === r.consistId)!.vehicleIds,
  );
  expect(sets[0].length).toBeGreaterThan(1);
  expect(sets[1]).toHaveLength(sets[0].length);
  expect(sets[1].some((id) => sets[0].includes(id))).toBe(false);
  const preview = () =>
    upcomingTrains(s, Infinity, SERVICE_END)
      .filter((t) => t.service === 'passenger' && t.number < 1900)
      .map((t) => t.number);
  const numbers = Array.from({ length: 26 }, (_, i) => 802 + i);
  expect(preview()).toEqual(numbers);
  const start = first.nextDue;
  for (let i = 0; i < numbers.length; i++) {
    const t = runs[Math.floor(i / 2) % 2];
    expect(t.nextDue).toBe(start + t.interval * i);
    t.nextDue = nextDispatch(s, 'passenger', t);
    t.direction = t.direction === 'westbound' ? 'eastbound' : 'westbound';
    expect(preview()).toEqual(numbers.slice(i + 1));
  }
  expect(first.nextDue).toBe(DAY + start);
  expect(second.nextDue).toBe(DAY + start + 2 * first.interval);
});
