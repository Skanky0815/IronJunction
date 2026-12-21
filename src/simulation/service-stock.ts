import type { GameState, ThroughServiceId, Vehicle } from '../shared/types';
import {
  serviceEngine,
  lineFor,
  type LocomotiveAssignment,
} from './train-services';
import { throughVehicles, throughPlan } from './through-fleet';
import { duty, localName, yard as exchangeYard } from './level-services';
import { parked } from './level-kit';

export function dropLabel(s: GameState) {
  return localName(s) + ' · ' + exchangeYard(s).drop.toUpperCase();
}
export function assembleThrough(
  s: GameState,
  service: ThroughServiceId,
  assignment?: LocomotiveAssignment,
) {
  const consist = throughPlan(s, service);
  const line = lineFor(s, service);
  const engine = serviceEngine(s, line, assignment);
  const yard = duty(s, 'exchange', service)?.yard;
  const cars = throughVehicles(consist);
  if (yard) for (const id of yard.wagons) cars[id].destination = dropLabel(s);
  return addServiceFleet(s, engine, cars);
}
export function addServiceFleet(
  s: GameState,
  engine: Vehicle,
  cars: Record<string, Vehicle>,
) {
  const ids = [engine.id, ...Object.keys(cars)];
  if (new Set(ids).size !== ids.length || ids.some((id) => s.vehicles[id]))
    throw Error('Fahrzeug bereits vorhanden.');
  Object.assign(s.vehicles, cars, { [engine.id]: engine });
  return ids;
}
export function scheduledConsist(
  s: GameState,
  service: ThroughServiceId,
  edgeId: string,
) {
  const ids = assembleThrough(s, service);
  const { staging } = throughPlan(s, service);
  const c = parked(
    lineFor(s, service).consistId,
    ids,
    edgeId,
    0,
    staging?.status ?? 'Bereit',
  );
  if (staging) c.movementMode = staging.mode;
  s.consists.push(c);
  return c;
}
