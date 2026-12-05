import { expect, it } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import {
  configurePassenger,
  PASSENGER_DWELL,
} from '../../src/simulation/passenger';
import {
  stationPopulation,
  coachPassengerCount,
} from '../../src/rendering/station-passenger-plan';
import { coachPassengerParts } from '../../src/rendering/coach-passenger-model';
import { stationPassengerParts } from '../../src/rendering/station-passenger-model';
import { COACH } from '../../src/rendering/compartment-coach-spec';
import { COACH_SEAT_HEIGHT } from '../../src/rendering/compartment-coach-seats';
it('reduziert Wartende während des Halts ohne die Besuchskennung zu ändern', () => {
  const s = createWorld();
  configurePassenger(s, true, 900);
  const p = s.passenger!;
  p.phase = 'boarding';
  p.dwellRemaining = PASSENGER_DWELL;
  const start = stationPopulation(s);
  p.dwellRemaining = PASSENGER_DWELL / 2;
  const middle = stationPopulation(s);
  p.dwellRemaining = 0;
  const end = stationPopulation(s);
  expect(start.count).toBeGreaterThan(middle.count);
  expect(middle.count).toBeGreaterThan(end.count);
  expect(start.seed).toBe(middle.seed);
  expect(middle.seed).toBe(end.seed);
});
it('zeigt in leeren Wagen keine Personen und begrenzt volle Wagen', () => {
  const state = createWorld();
  configurePassenger(state, true, 900);
  const v = state.vehicles['personenwagen-1'];
  expect(coachPassengerCount({ ...v, load: 0 })).toBe(0);
  expect(coachPassengerCount({ ...v, load: v.capacity * 100 })).toBe(8);
  expect(coachPassengerParts(v.length, 0, v.id)).toEqual([]);
});
it('verteilt Sitzende maßhaltig auf beide Fensterseiten außerhalb des Aborts', () => {
  const parts = coachPassengerParts(11.6, 8, 'test');
  const people = parts.filter(
    (p) => p.id.startsWith('seated:') && p.anchors?.seat,
  );
  expect(people).toHaveLength(8);
  expect(people.filter((p) => p.position.y < 0)).toHaveLength(4);
  expect(people.filter((p) => p.position.y > 0)).toHaveLength(4);
  for (const p of people)
    expect(p.position.z).toBeCloseTo(COACH.floor + COACH_SEAT_HEIGHT);
  expect(
    parts.find((p) => p.id === 'coach-interior')!.anchors,
  ).not.toHaveProperty('seat:1:-1:1');
});
it('verwendet bei derselben Belegung dieselben Bahnsteigpositionen', () => {
  const s = createWorld();
  const a = stationPassengerParts(s.network, 16, 'visit:1');
  expect(a).toEqual(stationPassengerParts(s.network, 16, 'visit:1'));
  expect(a.standing).toBe(12);
  expect(a.seated).toBe(4);
  const empty = stationPassengerParts(s.network, 0, 'visit:1');
  expect(empty.standing).toBe(0);
  expect(empty.seated).toBe(0);
  expect(empty.parts.length).toBeGreaterThan(0);
});
