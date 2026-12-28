import { chooseThroughSiding } from '../../src/simulation/through-refuge';
import { canMeetAtStation } from '../../src/simulation/station-conflicts';
import {
  departurePrecedence,
  waitingTrains,
} from '../../src/simulation/dispatching';
import { routeKey } from '../../src/simulation/network-schedule';
import { routeFor } from '../../src/simulation/district-plan';
import { serviceEntry } from '../../src/simulation/service-portals';
import { linkedSession } from '../helpers/linked-session';
import { selectPair } from '../../src/levels/network/linked-pair';
import { stationOf } from '../helpers/linked';
import { imminentMeeting } from '../../src/simulation/line-commitment';
import { platformStop } from '../../src/simulation/station-stops';
import { dwellTime } from '../../src/simulation/run-plan';
import { expect, it } from 'vitest';
import { createGame } from '../../src/simulation/fixed-timetable';
import { announceTrain } from '../../src/simulation/timetable';
import { withinDispatchWindow } from '../../src/simulation/dispatch-due';
import { dayEndStatus } from '../../src/simulation/day-end';
import { SERVICE_END, DAY } from '../../src/simulation/service-day';
import { travelOf } from '../../src/simulation/portals';

it.each(['passenger', 'goods'] as const)(
  'hält gemeldete Fahrten bis nach Mitternacht offen (%s)',
  (service) => {
    const s = createGame();
    const trip = s[service]!;
    const c = s.consists.find((x) => x.id === trip.consistId)!;
    trip.nextDue = SERVICE_END - 60;
    s.time = SERVICE_END - 1;
    const entry = announceTrain(
      s,
      service,
      c,
      travelOf(trip.direction),
      trip.nextDue,
    );
    s.time = SERVICE_END;
    expect(withinDispatchWindow(s, trip)).toBe(true);
    expect(
      dayEndStatus(s).pending.some((label) =>
        label.includes(String(entry.number)),
      ),
    ).toBe(true);
    s.time = DAY + 3600;
    expect(withinDispatchWindow(s, trip)).toBe(true);
    entry.arrival = s.time;
    expect(withinDispatchWindow(s, trip)).toBe(false);
    expect(dayEndStatus(s).pending).toEqual([]);
  },
);

it('beginnt nachts keinen unangemeldeten oder erst nach Dienstschluss fälligen Umlauf', () => {
  const s = createGame();
  const p = s.passenger!;
  p.nextDue = SERVICE_END - 30;
  s.time = SERVICE_END;
  expect(withinDispatchWindow(s, p)).toBe(false);
  const c = s.consists.find((x) => x.id === p.consistId)!;
  p.nextDue = SERVICE_END;
  announceTrain(s, 'passenger', c, travelOf(p.direction), p.nextDue);
  expect(withinDispatchWindow(s, p)).toBe(false);
});

it('plant eine Kreuzung bis zur regulären Haltedauer und wahrt die manuelle Bedienung', () => {
  const game = linkedSession(undefined, selectPair('falkenried', 'westhafen'));
  const s = stationOf(game, 'falkenried').state;
  s.interlockingMode = 'automatic';
  const p = s.passenger!;
  const other = s.linked!.reliefs![0];
  const departing = s.consists.find((c) => c.id === p.consistId)!;
  const arriving = s.consists.find((c) => c.id === other.consistId)!;
  p.direction = 'eastbound';
  p.phase = 'departing';
  p.stop = { ...platformStop(s.network, 1, 'g0'), platform: true };
  delete departing.offstage;
  departing.path = [{ edgeId: p.stop.edgeId, direction: 1 }];
  departing.head = p.stop.distance;
  const window = dwellTime(s, 'passenger', other.consistId)!;
  s.time = other.nextDue - window - 1;
  expect(imminentMeeting(s, departing, arriving)).toBe(false);
  s.time++;
  s.express!.nextDue = other.nextDue;
  expect(imminentMeeting(s, departing, arriving)).toBe(false);
  s.express!.enabled = false;
  expect(imminentMeeting(s, departing, arriving)).toBe(true);
  s.interlockingMode = 'manual';
  expect(imminentMeeting(s, departing, arriving)).toBe(false);
});

it('lässt am gleichen Portal den bereits übergebenen Zug vor, außer bei gesetztem Vorrang', () => {
  const game = linkedSession(undefined, selectPair('falkenried', 'westhafen'));
  const s = stationOf(game, 'falkenried').state;
  s.interlockingMode = 'automatic';
  s.time = 12 * 3600;
  const p = s.passenger!;
  const special = s.special!;
  const portal = serviceEntry(s.network, 'passenger', 'east').id;
  for (const trip of [p, special]) {
    trip.direction = 'eastbound';
    trip.nextDue = s.time - (trip === p ? 1800 : 0);
    const c = s.consists.find((c) => c.id === trip.consistId)!;
    c.offstage = portal;
    announceTrain(
      s,
      trip === p ? 'passenger' : 'special',
      c,
      'east',
      trip.nextDue,
    );
  }
  const c = s.consists.find((c) => c.id === p.consistId)!;
  const key = JSON.stringify([
    'passenger',
    routeKey(routeFor(s, 'passenger')),
    0,
    c.train!.category,
    c.train!.number,
  ]);
  s.linked!.receipts = { [s.linked!.partner + ':' + key]: s.time };
  const queue = waitingTrains(s).filter((t) => t.portal === portal);
  expect(queue[0].consistId).toBe(special.consistId);
  expect(departurePrecedence(s, p.consistId, portal)).toBeNull();
  expect(departurePrecedence(s, special.consistId, portal)).toContain(
    'Vorrang',
  );
  s.timetable.precedence = queue[0].runId;
  expect(departurePrecedence(s, p.consistId, portal)).toContain('Vorrang');
});

it('kreuzt die letzte Fahrt mit einer Durchfahrt nur bei freiem separatem Bahnsteig', () => {
  const game = linkedSession(undefined, selectPair('falkenried', 'lindenau'));
  const s = stationOf(game, 'falkenried').state;
  s.interlockingMode = 'automatic';
  const p = s.passenger!;
  const special = s.special!;
  const train = s.consists.find((c) => c.id === p.consistId)!;
  const other = s.consists.find((c) => c.id === special.consistId)!;
  p.direction = 'eastbound';
  special.direction = 'westbound';
  train.offstage = serviceEntry(s.network, 'passenger', 'east').id;
  other.offstage = serviceEntry(s.network, 'special', 'west').id;
  p.nextDue = SERVICE_END - p.interval - 1;
  const check = () => canMeetAtStation(s, train, other);
  expect(check()).toBe(false);
  p.nextDue++;
  expect(check()).toBe(true);
  expect(canMeetAtStation(s, other, train)).toBe(true);
  s.interlockingMode = 'manual';
  expect(check()).toBe(false);
  s.interlockingMode = 'automatic';
  const blocker = s.consists.find(
    (c) => c.vehicleIds.length && c !== train && c !== other,
  )!;
  delete blocker.offstage;
  blocker.path = [{ edgeId: 'g0', direction: 1 }];
  blocker.head = s.network.edges.g0.geometry.length / 2;
  expect(check()).toBe(false);
});

it('nutzt das Ausweichgleis erst für die fällige Rückfahrt vom Wendebahnhof', () => {
  const game = linkedSession(undefined, selectPair('falkenried', 'westhafen'));
  const s = stationOf(game, 'falkenried').state;
  s.interlockingMode = 'automatic';
  const p = s.linked!.reliefs![0];
  const train = s.consists.find((c) => c.id === p.consistId)!;
  p.direction = 'eastbound';
  train.offstage = serviceEntry(s.network, 'passenger', 'east').id;
  train.train = { category: 'P', number: 987 };
  const t = s.rapid!;
  t.direction = 'westbound';
  t.phase = 'approaching';
  const other = s.consists.find((c) => c.id === t.consistId)!;
  other.offstage = serviceEntry(s.network, 'rapid', 'west').id;
  s.time = p.nextDue - 1;
  chooseThroughSiding(s, 'rapid', t, other);
  expect(t.siding).toBeNull();
  s.time++;
  chooseThroughSiding(s, 'rapid', t, other);
  expect(t.siding).not.toBeNull();
});
