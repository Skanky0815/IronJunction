import { networkTrains } from '../../src/simulation/network-calls';
import { upcomingTrains } from '../../src/simulation/timetable-preview';
import {
  routeFor,
  activeRoute,
  checkTiming,
} from '../../src/simulation/district-plan';
import { easternTimetable } from '../../src/levels/network/timetable';
import { expect, it } from 'vitest';
import { linkedSession } from '../helpers/linked-session';
import { selectPair } from '../../src/levels/network/linked-pair';
import { returningTrain } from '../../src/simulation/line-commitment';
import { serviceEntry } from '../../src/simulation/service-portals';
import { stationOf } from '../helpers/linked';

it('hält nur die gemeinsame Ausfahrt für einen fälligen Wendezug frei und begrenzt das Warten', () => {
  const game = linkedSession(undefined, selectPair('falkenried', 'westhafen'));
  const s = stationOf(game, 'falkenried').state;
  s.interlockingMode = 'automatic';
  const p = s.linked!.reliefs![0];
  const c = s.consists.find((x) => x.id === p.consistId)!;
  const goods = s.goods!;
  const g = s.consists.find((x) => x.id === goods.consistId)!;
  c.offstage = serviceEntry(s.network, 'passenger', 'east').id;
  c.train = { category: 'P', number: 987 };
  p.nextDue += p.interval;
  p.direction = 'eastbound';
  const check = () => returningTrain(s, g, 'g4');
  s.time = p.nextDue - 1;
  expect(check()).toBeUndefined();
  s.time++;
  expect(check()).toContain('987');
  const previous = p.availableAt;
  p.availableAt = s.time;
  expect(check()).toBeUndefined();
  p.availableAt = previous;
  expect(returningTrain(s, g, null)).toBeUndefined();
  s.interlockingMode = 'manual';
  expect(check()).toBeUndefined();
  s.interlockingMode = 'automatic';
  goods.direction = 'eastbound';
  expect(check()).toBeUndefined();
  goods.direction = 'westbound';
  s.time += p.interval;
  expect(check()).toBeUndefined();
});

it.each([
  ['westhafen', 20],
  ['lindenau', 35],
] as const)(
  'zeigt an beiden Enden mit %s dieselbe Trasse für den Gegenzug',
  (partner, minutes) => {
    const game = linkedSession(undefined, selectPair('falkenried', partner));
    const s = stationOf(game, 'falkenried').state;
    const due = 18 * 3600 + minutes * 60;
    const route = routeFor(s, 'express');
    expect(s.express!.interval).toBe(route.interval);
    expect(
      upcomingTrains(s, Infinity, 21 * 3600).find((t) => t.number === 103)?.due,
    ).toBe(due);
    for (const station of game.stations)
      expect(
        networkTrains(station.state).find((t) => t.number === 103)?.slot,
      ).toBe(due);
    const mirrored = {
      ...easternTimetable.express,
      partnerInterval: { end: 'origin' as const, seconds: 3600 },
    };
    expect(activeRoute(s, mirrored).interval).toBe(
      partner === 'lindenau' ? 3600 : mirrored.interval,
    );
    expect(() =>
      checkTiming(
        { ...mirrored, partnerInterval: { end: 'origin', seconds: 0 } },
        'express',
      ),
    ).toThrow('Takt');
  },
);
