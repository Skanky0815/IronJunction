import { expect, it } from 'vitest';
import { levelData } from '../../src/levels/catalog';
import { bookExchange, idleDemand } from '../../src/simulation/demand-traffic';
import { checkTiming } from '../../src/simulation/district-plan';
import { scheduledDay } from '../../src/simulation/scheduled-plan';
import { freshStation } from '../helpers/stations';

it.each(['westhafen', 'eichenfeld'] as const)(
  '%s bucht erst bei erreichter Mindestgruppe genau eine Fahrt mit dem Vorlauf der Linie',
  (id) => {
    const s = freshStation(id);
    const plan = levelData(id).timetable;
    const route = plan.goods!;
    const r = s.scheduledRuns!.find((x) => x.service === 'goods')!;
    const c = s.consists.find((x) => x.id === r.consistId)!;
    s.time = 11 * 3600;
    const demand = {
      lead: 137,
      separation: 0,
      minimumWagons: c.vehicleIds.length + 1,
    };
    try {
      plan.goods = { ...route, demand };
      expect(bookExchange(s, c, r)).toBe(false);
      expect(idleDemand(s, c.id)).toBe(true);
      demand.minimumWagons = 2;
      expect(bookExchange(s, c, r)).toBe(true);
      expect(r.due).toBe(s.time + demand.lead);
      const number = r.number;
      s.time += 30;
      expect(bookExchange(s, c, r)).toBe(true);
      expect(c.train?.number).toBe(number);
      expect(r.due).toBe(s.time + demand.lead - 30);
      expect(scheduledDay(s).filter((x) => x.service === 'goods')).toEqual([r]);
    } finally {
      plan.goods = route;
    }
  },
);

it.each([
  { lead: -1 },
  { minimumWagons: 0 },
  { minimumWagons: 1.5 },
  { separation: NaN },
])('weist ungültige Bedarfsregeln zurück %o', (change) => {
  const route = levelData('westhafen').timetable.goods!;
  expect(() =>
    checkTiming({ ...route, demand: { ...route.demand!, ...change } }, 'goods'),
  ).toThrow('Bedarfstrasse');
});
