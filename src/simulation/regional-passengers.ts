import { operatingRegion } from '../levels/regions';
import type { GameState } from '../shared/types';
import type { RegionalReport } from '../shared/linked-types';
import { passengerPlan, type PassengerDuty } from './passenger-plan';

type Run = PassengerDuty['runs'][number];

function description(category: string) {
  if (category === 'P') return 'Personenzug';
  return category === 'S' ? 'Schnellzug · Halt nur in Großstadt' : 'D-Zug';
}

function position(
  now: number,
  { path, vehicles }: Run,
): RegionalReport | undefined {
  const { category, number, calls, slot, route } = path;
  const i = calls.findIndex((c) => c.arrival !== null && c.arrival > now);
  if (i < 1) return;
  const from = calls[i - 1],
    to = calls[i];
  const start = from.departure;
  if (start === null || (i === 1 && now < start)) return;
  const waiting = now < start;
  return {
    id: 'plan-' + category + number + '-' + slot,
    label: category + ' ' + number,
    category: description(category),
    from: from.id,
    to: to.id,
    vehicles,
    route,
    waiting,
    fraction: waiting ? 0 : (now - start) / (to.arrival! - start),
    status: waiting
      ? 'planmäßiger Halt in ' + from.name
      : 'nach Fahrplan Richtung ' + to.name,
  };
}

export function regionalPassengers(s: GameState) {
  return passengerPlan(s.time, operatingRegion(s))
    .flatMap((d) => d.runs)
    .map((run) => position(s.time, run))
    .filter((t) => t !== undefined)
    .filter(
      (t) =>
        !s.region ||
        (s.region.fixed &&
          t.from !== s.levelId &&
          t.to !== s.levelId &&
          !s.consists.some(
            (c) =>
              c.train &&
              c.train.category + ' ' + c.train.number === t.label &&
              !c.offstage,
          )),
    );
}
