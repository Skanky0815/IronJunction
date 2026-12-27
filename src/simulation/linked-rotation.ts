import type { GameState, PassengerTraffic, Consist } from '../shared/types';
import { regularSlot, routeFor } from './district-plan';
import { DAY, dayOf, inServiceHours, timeOfDay } from './service-day';
import { addServiceFleet } from './service-stock';

export function passengerFor(s: GameState, id: string) {
  if (s.counterPassenger?.consistId === id) return s.counterPassenger;
  return s.linked?.reliefs?.find((r) => r.consistId === id) ?? s.passenger;
}

function extraTrain(s: GameState, source: Consist, name: string) {
  const id = source.id + '-' + name;
  if (s.consists.some((c) => c.id === id))
    throw Error('Doppelter Umlauf ' + id);
  const fleet = source.vehicleIds.map((key) => {
    const v = structuredClone(s.vehicles[key]);
    v.id += '-' + name;
    v.number += ' · ' + name;
    return v;
  });
  const [engine, ...cars] = fleet;
  const vehicleIds = addServiceFleet(
    s,
    engine,
    Object.fromEntries(cars.map((v) => [v.id, v])),
  );
  s.consists.push({ ...structuredClone(source), id, vehicleIds });
  s.linked!.plans![id] = structuredClone(fleet);
  return { consistId: id, locomotiveId: engine.id };
}

export function prepareRotations(s: GameState) {
  const p = s.passenger;
  if (!p || !s.linked?.plans?.[p.consistId]) return;
  const route = routeFor(s, 'passenger', p.consistId);
  if (!route.reliefs?.length) return;
  const source = s.consists.find((c) => c.id === p.consistId)!;
  if (!source.vehicleIds.length) return;
  s.linked.reliefs = route.reliefs.map((name, i) => ({
    ...structuredClone(p),
    ...extraTrain(s, source, name),
    nextDue: p.nextDue + 2 * (i + 1) * route.interval,
  }));
}

export function rotationOffset(s: GameState, id: string, interval: number) {
  const i = s.linked?.reliefs?.findIndex((r) => r.consistId === id) ?? -1;
  return 2 * (i + 1) * interval;
}

export function nextRotation(
  s: GameState,
  t: Pick<PassengerTraffic, 'nextDue' | 'consistId'>,
) {
  const extras = s.linked?.reliefs;
  if (
    !extras?.length ||
    !(
      s.passenger?.consistId === t.consistId ||
      extras.some((r) => r.consistId === t.consistId)
    )
  )
    return;
  const { first, interval } = regularSlot(s, 'passenger', t.consistId);
  const slot = Math.round((timeOfDay(t.nextDue) - first) / interval);
  const next = t.nextDue + interval * (slot % 2 ? 1 + 2 * extras.length : 1);
  return dayOf(next) === dayOf(t.nextDue) && inServiceHours(next)
    ? next
    : (dayOf(t.nextDue) + 1) * DAY +
        first +
        rotationOffset(s, t.consistId, interval);
}
