import { scheduledPlatforms } from '../levels/regions/operation';
import { stateLevel } from '../levels/catalog';
import { crossingServices } from '../levels/network/line-slots';
import type { GameState } from '../shared/types';
import { DAY, dayOf, timeOfDay } from './service-day';

export function counterPlan(s: GameState) {
  const plan = stateLevel(s)?.counter;
  return plan?.services.length ? plan : undefined;
}

export function counterPlatform(s: GameState) {
  const platform = s.region
    ? scheduledPlatforms(s).origin
    : counterPlan(s)?.platform;
  if (!platform) throw Error('Kein Bereitstellungsgleis für den Gegenzug.');
  return platform;
}

export function counterServices(s?: GameState) {
  if (!s) return crossingServices;
  return counterPlan(s)?.services ?? [];
}

export function nextCrossingDue(time: number, s?: GameState) {
  const services = counterServices(s);
  const day = dayOf(time) * DAY;
  if (!services.length) throw Error('Kein Gegenzug im Fahrplan.');
  return Math.min(
    ...services.map(({ at }) => {
      const slot = day + at;
      return slot > time + 1e-7 ? slot : slot + DAY;
    }),
  );
}

export function counterTrainNumber(due: number, s?: GameState) {
  const job = counterServices(s).find((job) => job.at === timeOfDay(due));
  if (!job) throw Error('Unbekannte Fahrzeit des Gegenzugs.');
  return job.number;
}
