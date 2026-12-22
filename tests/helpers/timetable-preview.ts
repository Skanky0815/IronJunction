import type { GameState } from '../../src/shared/types';
import { dayOf } from '../../src/simulation/service-day';
import { dayTrains } from '../../src/simulation/timetable-preview';

const SERVICES = ['passenger', 'express', 'rapid', 'goods'] as const;
const regular = (n: number) => n < 1900;

export function phantoms(s: GameState) {
  return dayTrains(s).filter((t) =>
    s.timetable.entries.some(
      (e) =>
        e.service === t.service &&
        regular(e.number) === regular(t.number) &&
        e.arrival === null &&
        e.plannedArrival !== null &&
        Math.abs(e.plannedArrival - t.plannedArrival) < 1,
    ),
  );
}

function dayNumbers(s: GameState, service: string) {
  const today = dayOf(s.time);
  const announced = s.timetable.entries
    .filter((e) => e.service === service)
    .filter((e) => dayOf(e.plannedArrival ?? e.departure ?? s.time) === today)
    .map((e) => e.number);
  const planned = dayTrains(s)
    .filter((t) => t.service === service)
    .map((t) => t.number);
  return [...announced, ...planned].filter(regular);
}

export function numberGaps(s: GameState) {
  return SERVICES.flatMap((service) => {
    const numbers = dayNumbers(s, service).sort((a, b) => a - b);
    return numbers.flatMap((n, i) =>
      i > 0 && n !== numbers[i - 1] + 1
        ? [`${service} ${numbers[i - 1]}→${n}`]
        : [],
    );
  });
}

export function previewProblems(s: GameState) {
  return {
    at: (s.time / 3600).toFixed(2),
    phantoms: phantoms(s).map((t) => `${t.category} ${t.number}`),
    gaps: numberGaps(s),
  };
}
