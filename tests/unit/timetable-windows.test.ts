import { levelData } from '../../src/levels/catalog';
import { startStation } from '../../src/simulation/district';
import { variableSlot } from '../../src/simulation/special-trains';
import { expect, it } from 'vitest';
import {
  easternTimetable,
  harbourTimetable,
} from '../../src/levels/network/timetable';
import { checkTiming, dailySlots } from '../../src/simulation/district-plan';
import {
  availableSlot,
  specialAnnounceAt,
} from '../../src/simulation/special-trains';
import { DAY, SERVICE_END } from '../../src/simulation/service-day';

const plan = harbourTimetable.special.variable;
const start = 10 * 3600;
const until = start + 1200;

it('verschiebt variable Trassen vor der Ankündigung auch durch angrenzende Fenster', () => {
  const variable = {
    ...plan,
    reserved: [
      { from: start, until: start + 300 },
      { from: start + 300, until },
    ],
  };
  for (const day of [0, DAY]) {
    expect(availableSlot(day + start - 1, variable)).toBe(day + start - 1);
    expect(availableSlot(day + start, variable)).toBe(day + until);
    expect(availableSlot(day + until, variable)).toBe(day + until);
    expect(availableSlot(day + start, plan)).toBe(day + start);
    const nextDue = availableSlot(day + start + 200, variable);
    expect(specialAnnounceAt({ nextDue }, variable.lead)).toBe(
      day + until - plan.lead,
    );
  }
});
it('weist ungültige, überlappende und zu spät endende Fenster zurück', () => {
  for (const reserved of [
    [{ from: start, until: start }],
    [
      { from: start, until },
      { from: start + 1, until },
    ],
    [{ from: start, until: SERVICE_END }],
  ]) {
    expect(() =>
      checkTiming(
        { ...harbourTimetable.special, variable: { ...plan, reserved } },
        'special',
      ),
    ).toThrow('Trassenfenster');
  }
});
it('staffelt die Abendtrassen vor dem Güterzug und lässt beide D-Züge im Fahrplan', () => {
  const { express, passenger, goods, special } = easternTimetable;
  const slots = (route: { first: number; interval: number }) => [
    ...dailySlots(route.first, route.interval, SERVICE_END),
  ];
  const evening = slots(express);
  expect(evening).toHaveLength(2);
  expect(evening[1]).toBeGreaterThan(slots(passenger)[20]);
  expect(evening[1]).toBeLessThan(slots(goods)[5]);
  expect(availableSlot(evening[1], special.variable)).toBeGreaterThan(
    slots(goods)[5],
  );
});

it('beachtet dieselben Fenster bei Abfertigung, gebundenen Umläufen und Tageswechsel', () => {
  for (const id of ['falkenried', 'westhafen'] as const) {
    const level = levelData(id);
    const original = level.timetable;
    try {
      const variable = {
        ...plan,
        spread: 0,
        restart: start,
        reserved: [{ from: start, until }],
      };
      level.timetable = {
        ...original,
        rapid: { ...original.rapid!, first: null, interval: 7200, variable },
      };
      const s = startStation(id);
      const due =
        s.rapid?.nextDue ??
        s.scheduledRuns?.find((r) => r.service === 'rapid')?.slot;
      expect(due).toBe(until);
      expect(variableSlot(s, 'rapid', 2, s.time + 60)).toBe(until);
      s.time = SERVICE_END - 60;
      expect(variableSlot(s, 'rapid', 2)).toBe(DAY + until);
    } finally {
      level.timetable = original;
    }
  }
});
