import { expect, it } from 'vitest';
import { linkedSession } from '../helpers/linked-session';
import { selectPair } from '../../src/levels/network/linked-pair';
import { stationOf } from '../helpers/linked';
import { announceTrain, LATE_THRESHOLD } from '../../src/simulation/timetable';
import { beginStop } from '../../src/simulation/passenger-exchange';
import { availablePlatform } from '../../src/simulation/train-goals';
import { serviceEntry } from '../../src/simulation/service-portals';
import { checkTiming, routeFor } from '../../src/simulation/district-plan';

function setup() {
  const session = linkedSession(
    undefined,
    selectPair('falkenried', 'westhafen'),
  );
  const s = stationOf(session, 'falkenried').state;
  s.interlockingMode = 'automatic';
  const p = s.linked!.reliefs![0];
  const c = s.consists.find((x) => x.id === p.consistId)!;
  c.offstage = serviceEntry(s.network, 'passenger', 'east').id;
  const e = announceTrain(s, 'passenger', c, 'east', p.nextDue);
  c.train!.number = e.number = 999;
  return { s, c, e };
}

it('nutzt bei Verspätung nur die Haltreserve bis zur Mindestzeit der Linie', () => {
  const { s, c, e } = setup();
  const duration = (delay: number) => {
    s.time = e.arrival = e.plannedArrival! + delay;
    return beginStop(s, c, 'passenger');
  };
  const dwell = e.plannedDeparture! - e.plannedArrival!;
  expect(duration(-10)).toBe(dwell);
  expect(duration(20)).toBe(dwell - 20);
  expect(duration(600)).toBe(60);
  expect(e.plannedDeparture).toBe(e.plannedArrival! + dwell);
  const route = routeFor(s, 'passenger');
  const previous = route.minimumDwell;
  try {
    route.minimumDwell = 85;
    expect(duration(600)).toBe(85);
    delete route.minimumDwell;
    expect(duration(600)).toBe(dwell);
  } finally {
    route.minimumDwell = previous;
  }
});

it('bevorzugt bei großer Verspätung die gerade Einfahrt und wahrt Gleisausschlüsse', () => {
  const { s, c, e } = setup();
  const track = (avoid?: string) =>
    availablePlatform(s, c, 'passenger', 'eastbound', avoid)?.position.edgeId;
  s.time = e.plannedArrival! + LATE_THRESHOLD;
  expect(track()).toBe('g0');
  s.time++;
  expect(track()).toBe('g1');
  expect(track('g1')).toBe('g0');
  s.interlockingMode = 'manual';
  expect(track()).toBe('g0');
});

it('weist ungültige Mindesthalte zurück', () => {
  const { s } = setup();
  for (const minimumDwell of [-1, 0, Infinity, NaN])
    expect(() =>
      checkTiming({ ...routeFor(s, 'passenger'), minimumDwell }, 'passenger'),
    ).toThrow('Mindesthalt');
});

it('teilt die verbleibende Zeit gleichmäßig auf Ausstieg und Einstieg auf', () => {
  const game = linkedSession(undefined, selectPair('falkenried', 'westhafen'));
  const s = stationOf(game, 'westhafen').state;
  const r = s.scheduledRuns!.find(
    (r) => r.service === 'passenger' && !r.counter,
  )!;
  const c = s.consists.find((c) => c.id === r.consistId)!;
  const stop = () => beginStop(s, c, r.service);
  expect(stop()).toBe(60);
  r.arrivals[r.slot] = r.arrival + 20;
  expect(stop()).toBe(50);
  r.arrivals[r.slot] = r.arrival + 600;
  expect(stop()).toBe(30);
  r.phase = 'returning';
  s.time = r.arrival + 900;
  expect(stop()).toBe(30);
});
