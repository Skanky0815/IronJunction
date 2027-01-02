import { lineFor, serviceEngine } from './train-services';
import type {
  Network,
  Vehicle,
  GameState,
  ThroughServiceId,
} from '../shared/types';
import type {
  VehicleSpec,
  StockPlan,
  Position,
  Formation,
} from '../levels/stock';
import { stateLevel } from '../levels/catalog';
import { locomotiveVehicle } from './locomotive-vehicle';
import { locomotiveClass } from './locomotive-classes';
import { wagonVehicle } from './wagon-vehicles';
import { wagonClasses } from './wagon-classes';
import { standardVariant } from './vehicle-variants';
import { OWN_FLEET } from './prices';
import { parked } from './level-kit';

export function stationEngine(id: string, model: string, number: string) {
  const type = locomotiveClass(model);
  if (!type) throw Error('Unbekannte Lokbauart ' + model);
  return locomotiveVehicle(type, id, number);
}
export function stockVehicle(spec: VehicleSpec): Vehicle {
  const { id, number, condition = 100 } = spec;
  if (!(condition >= 0 && condition <= 100))
    throw Error('Ungültiger Fahrzeugzustand ' + id);
  if ('engine' in spec) {
    const v = stationEngine(id, spec.engine, number);
    const fill = spec.fill ?? 1;
    if (!(fill >= 0 && fill <= 1)) throw Error('Ungültiger Füllstand ' + id);
    return {
      ...v,
      condition,
      water: v.water * fill,
      fuel: v.fuel * fill,
      sand: v.sand * fill,
    };
  }
  return stockWagon(spec);
}
function stockWagon(spec: Extract<VehicleSpec, { wagon: string }>) {
  const { id, number, condition = 100 } = spec;
  const c = wagonClasses.find((w) => w.key === spec.wagon);
  if (!c) throw Error('Unbekannte Wagenbauart ' + spec.wagon);
  const v = wagonVehicle(
    c,
    { id, number, owner: OWN_FLEET, administration: spec.administration },
    spec.brakeCab === undefined
      ? undefined
      : { ...standardVariant, brakeCab: spec.brakeCab },
  );
  if ((spec.load ?? 0) < 0 || (spec.load ?? 0) > (spec.capacity ?? v.capacity))
    throw Error('Ungültige Ladung ' + id);
  return {
    ...v,
    condition,
    load: spec.load ?? 0,
    capacity: spec.capacity ?? v.capacity,
    cargo: spec.cargo ?? v.cargo,
    facing: spec.facing ?? v.facing,
  };
}
export function stockFleet(stock: StockPlan) {
  const vehicles: Record<string, Vehicle> = {};
  for (const train of stock.trains)
    for (const unit of train.units) {
      if (Object.hasOwn(vehicles, unit.id))
        throw Error('Doppelte Fahrzeugnummer ' + unit.id);
      vehicles[unit.id] = stockVehicle(unit);
    }
  if (vehicles[stock.primary]?.kind !== 'locomotive')
    throw Error('Startlok fehlt.');
  return vehicles;
}
function startHead(n: Network, pos: Position) {
  const length = n.edges[pos.edge]?.geometry.length;
  if (!length) throw Error('Startgleis fehlt: ' + pos.edge);
  if ('head' in pos) return pos.head;
  if ('fromEnd' in pos) return length - pos.fromEnd;
  const marker = n.stopMarkers.find(
    (m) => m.id === pos.marker && m.position.edgeId === pos.edge,
  );
  if (!marker) throw Error('Halttafel fehlt: ' + pos.marker);
  return pos.direction === -1
    ? length - marker.position.distance
    : marker.position.distance;
}
export function startConsist(n: Network, train: Formation, fixed: boolean) {
  const pos =
    fixed && train.fixedPosition ? train.fixedPosition : train.position;
  const head = startHead(n, pos);
  if (
    !train.units.length ||
    !(head >= 0 && head <= n.edges[pos.edge].geometry.length)
  )
    throw Error('Ungültige Aufstellung ' + train.id);
  const c = parked(
    train.id,
    train.units.map((u) => u.id),
    pos.edge,
    head,
    pos.status,
  );
  c.path[0].direction = pos.direction ?? 1;
  c.movementMode = train.mode ?? 'shunt';
  return c;
}
export function stationStock(
  network: Network,
  stock: StockPlan,
  fixed: boolean,
) {
  const vehicles = stockFleet(stock);
  const consists = stock.trains.map((t) => startConsist(network, t, fixed));
  if (new Set(consists.map((c) => c.id)).size !== consists.length)
    throw Error('Doppelte Zugkennung.');
  return { vehicles, consists };
}
export function primaryLocomotive(s: GameState) {
  const runs = s.scheduledRuns;
  const primary = stateLevel(s)?.stock.primary;
  if (s.region && runs?.length && primary && !s.vehicles[primary]) {
    const current = runs.find((r) =>
      s.consists.some((c) => c.id === r.consistId && !c.offstage),
    );
    return (current ?? runs.reduce((a, b) => (a.due < b.due ? a : b)))
      .consistId;
  }
  return primary && s.vehicles[primary]?.kind === 'locomotive'
    ? primary
    : Object.values(s.vehicles).find(
        (v) => v.kind === 'locomotive' && v.owner === OWN_FLEET,
      )?.id;
}

export function stationWagon(
  id: string,
  mark: 'G' | 'Omk',
  serial: number,
  brakeCab = false,
  load = 0,
) {
  const wagon = mark === 'G' ? 'g' : 'omk';
  return stockVehicle({
    id,
    wagon,
    number: mark + ' ' + serial,
    brakeCab,
    load,
  });
}
export function visitingEngine(
  s: GameState,
  service: ThroughServiceId,
  destination: string,
) {
  return { ...serviceEngine(s, lineFor(s, service)), destination };
}
