import { LOADING_START } from '../../src/test-levels/loading-world';
import { runUntil } from '../helpers/scenario';
import { lineState } from '../../src/simulation/line-blocks';
import { lineTrainOf } from '../../src/simulation/virtual-line';
import { grantOffers } from '../helpers/line-arrival';
import { expect, it } from 'vitest';
import { applyCommand, tick } from '../../src/simulation/engine';
import {
  FIXED_TIMETABLE,
  createGame,
} from '../../src/simulation/fixed-timetable';
import { requestFreight } from '../../src/simulation/freight';
import { validateSave } from '../../src/persistence/save';
import { upcomingTrains } from '../../src/simulation/timetable-preview';

it('startet Personen- und Durchgangszüge nach festem Takt, die Übergabe nur auf Anforderung', () => {
  const s = createGame();
  expect(s.passenger).toMatchObject({
    enabled: true,
    interval: FIXED_TIMETABLE.passenger.interval,
    nextDue: FIXED_TIMETABLE.passenger.first,
  });
  expect(s.express!.nextDue).toBe(FIXED_TIMETABLE.express.first);
  expect(s.goods!.nextDue).toBe(FIXED_TIMETABLE.goods.first);
  expect(s.special!.enabled).toBe(true);
  expect(s.freight).toBeUndefined();
  expect(validateSave(s)).toEqual(s);
  for (let i = 0; i < 20 * 60 * 30 + 40; i++) {
    tick(s);
    grantOffers(s);
  }
  expect(s.passenger!.visit).toBe(1);
  s.time = LOADING_START;
  requestFreight(s);
  expect(s.freight!.enabled).toBe(false);
});

it('plant die kommenden Züge des festen Fahrplans mit wechselnder Richtung', () => {
  const s = createGame();
  const rows = upcomingTrains(s).map((t) => [t.category, t.due / 3600, t.to]);
  expect(rows.slice(0, 3)).toEqual([
    ['P', 8.25, 'Westhafen'],
    ['P', 8.75, 'Lindenau'],
    ['Dg', 8.75, 'Westhafen'],
  ]);
  expect(rows).toContainEqual(['D', 9.25, 'Westhafen']);
  const first = upcomingTrains(s)[0];
  expect(first.plannedDeparture! - first.plannedArrival).toBe(120);
  const predicted = upcomingTrains(s)
    .slice(0, 2)
    .map((t) => t.number);
  for (let i = 0; i < 20 * 60 * 20 + 40; i++) tick(s);
  expect(upcomingTrains(s)[0].due).toBe(8.75 * 3600);
  expect(s.timetable.entries[0]).toMatchObject({
    category: 'P',
    number: predicted[0],
  });
  expect(upcomingTrains(s)[0].number).toBe(predicted[1]);
});

it(
  'fährt den festen Fahrplan im automatischen Stellwerk vier Stunden ohne Festfahren',
  { timeout: 150_000 },
  () => {
    const s = createGame();
    delete s.expressGoods;
    applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
    for (let i = 0; i < 4 * 3600 * 20; i++) tick(s);
    expect(s.passenger!.completedVisits).toBeGreaterThanOrEqual(4);
    expect(s.goods!.completedVisits).toBeGreaterThanOrEqual(1);
    expect(s.express!.completedVisits).toBeGreaterThanOrEqual(1);
    expect(validateSave(s)).toEqual(s);
  },
);

it('hält die Einfahrt für Üb 44002 frei und lässt P 803 und D 102 nacheinander fahren', () => {
  const s = createGame();
  applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
  runUntil(s, (s) => s.time >= 9 * 3600, 73000);
  requestFreight(s);
  runUntil(s, (s) => s.freight?.phase === 'arriving');
  expect(s.goods!.overtakes).toBe(0);
  expect(s.goods!.siding).toBeNull();
  const id = s.passenger!.consistId;
  runUntil(s, (s) => lineTrainOf(s, id)?.direction === 'outbound');
  const east = () => lineState(s, 'east');
  runUntil(s, (s) => (lineTrainOf(s, id)?.position ?? 0) > 6000);
  expect(s.consists.find((c) => c.id === id)?.train?.number).toBe(803);
  expect(s.timetable.entries.some((e) => e.number === 804)).toBe(false);
  expect(upcomingTrains(s).find((t) => t.service === 'passenger')?.number).toBe(
    804,
  );
  expect(east().accepted).toContain(id);
  expect(lineTrainOf(s, s.express!.consistId)).toBeUndefined();
  runUntil(s, () => east().arrivals.some((a) => a.label === 'P 803'));
  expect(east().accepted).not.toContain(id);
  expect(
    east().trains.some((t) => t.consistId === id && t.direction === 'outbound'),
  ).toBe(false);
  expect(s.reservations.some((r) => r.consistId === id)).toBe(false);
  runUntil(
    s,
    (s) => lineTrainOf(s, s.express!.consistId)?.direction === 'inbound',
  );
  expect(s.freight!.phase).toBe('waiting');
  expect(s.timetable.entries.filter((e) => e.number === 102)).toHaveLength(1);
  runUntil(s, (s) => s.express!.completedVisits === 1);
});
