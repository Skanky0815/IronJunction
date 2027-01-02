import { passengerPlan } from './passenger-plan';
import { operatingRegion } from '../levels/regions';
import { stateLevel } from '../levels/catalog';
import { operation, scheduledPlatforms } from '../levels/regions/operation';
import type { Consist, GameState } from '../shared/types';
import type { ScheduledRun } from '../shared/scheduled-run';
import { offstageAt, portalById } from './portals';
import { consistLength } from './track';

export function openingWagons(s: GameState, r: ScheduledRun) {
  const service = operation(s)?.service;
  const mixed = service?.kind === 'scheduled' && service.platforms.mixed;
  if (!mixed || mixed.number !== r.number) return [];
  const train = stateLevel(s)!.stock.trains.find(
    (t) => t.id === mixed.consist,
  )!;
  return train.units
    .map((v) => v.id)
    .filter((k) => s.vehicles[k]?.kind === 'wagon');
}

export function mixedWagon(s: GameState, r: ScheduledRun, id: string) {
  const service = operation(s)?.service;
  if (
    service?.kind !== 'scheduled' ||
    !service.platforms.mixed ||
    s.vehicles[id]?.kind !== 'wagon'
  )
    return false;
  const duty = passengerPlan(r.slot, operatingRegion(s)).find(
    (d) => d.runs[0].vehicles[0].id === r.consistId,
  );
  return !!duty && !duty.runs[0].vehicles.some((v) => v.id === id);
}

export function attachOpeningFreight(s: GameState) {
  const mixed = scheduledPlatforms(s).mixed;
  if (!mixed) return;
  const initial = s.consists.find((c) => c.id === mixed.consist)!;
  const run = s.scheduledRuns!.find((r) => r.number === mixed.number);
  if (!run?.returnNumber || run.counter)
    throw Error('Fehlender PmG · ' + mixed.number);
  const c = s.consists.find((x) => x.id === run.consistId)!;
  const wagons = openingWagons(s, run);
  for (const id of initial.vehicleIds)
    if (!wagons.includes(id)) delete s.vehicles[id];
  s.consists = s.consists.filter((x) => x !== initial);
  addFreight(s, c, run, wagons);
}

export function addFreight(
  s: GameState,
  c: Consist,
  run: ScheduledRun,
  wagons: string[],
) {
  c.vehicleIds.push(...wagons);
  Object.assign(
    c,
    offstageAt(portalById(s.network, run.entry), consistLength(s, c)),
  );
}
