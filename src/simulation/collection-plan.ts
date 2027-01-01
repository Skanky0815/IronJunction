import type { DistrictWagon } from '../shared/district-freight';
import type { Consist, GameState, Vehicle } from '../shared/types';
import { operatingRegion } from '../levels/regions';
import { receivingLength, stopRoutes } from '../levels/regions/routes';
import { transferEngine } from './district-deliveries';
import { locomotiveVehicle } from './locomotive-vehicle';
import { wagonClasses } from './wagon-classes';
import { wagonVehicle } from './wagon-vehicles';
import { OWN_FLEET } from './prices';
import { importVehicle } from './port-imports';
import { COUPLER_GAP } from './track';
import { requireNeighbourPortal } from './neighbour-connection';
import {
  planFreightWagons,
  type PlannedFreightWagon,
} from './freight-planning';
import { brakeFreightPlan } from './freight-brake-planning';
import { transferBrakeRule } from './transfer-formation';
import { stock } from './economy-state';
import { neighbourWait } from './industries';
import { freightNeighbours } from './level-freight';
import { unassigned } from './economy-assign';
import { transferFleet } from './freight-fleet';
import { installPickup } from './transfer-pickup';

export const VISIT_ENGINE = 'bezirk-lok';
export const VISIT_VAN = 'bezirk-pwg';

export function collectionFleet(s: GameState) {
  const type = transferEngine(operatingRegion(s));
  const pwg = wagonClasses.find((c) => c.key === 'pwg')!;
  return [
    locomotiveVehicle(type, VISIT_ENGINE, type.number),
    wagonVehicle(pwg, {
      id: VISIT_VAN,
      number: pwg.mark + ' 7201',
      owner: OWN_FLEET,
    }),
  ];
}
export function localPickups(s: GameState, destination?: string) {
  return s.orders.filter(
    (o) =>
      o.operation === 'load' &&
      o.phase === 'ready' &&
      (!destination || o.to === destination) &&
      s.consists.some((c) => !c.offstage && c.vehicleIds.includes(o.vehicleId)),
  );
}
export function queuedCars(s: GameState) {
  return (s.region?.district?.trains ?? [])
    .flatMap((t) =>
      t.wagons.filter(
        (w) => w.transfer && !w.vehicleId && w.delivered === undefined,
      ),
    )
    .sort((a, b) => a.transfer!.release - b.transfer!.release);
}
export function serviceNeeded(s: GameState, peer: string) {
  return (
    localPickups(s, peer).length > 0 ||
    s.economy.transports.some(
      (t) =>
        t.from === peer &&
        unassigned(t) >= 1 &&
        stock(s, peer, t.commodity) >= 1,
    )
  );
}
export function nextStop(s: GameState) {
  const visit = s.region?.dispatch?.visit;
  if (!visit) return;
  return visit.returning || visit.path.length === 1
    ? operatingRegion(s).distribution.hub
    : visit.path[1];
}
export function remainingSetOut(s: GameState, c: Consist) {
  const visit = s.region?.dispatch?.visit;
  if (!visit || !c.vehicleIds.includes(VISIT_ENGINE)) return [];
  const keep = new Set(localPickups(s, nextStop(s)).map((o) => o.vehicleId));
  return visit.drop.filter((id) => c.vehicleIds.includes(id) && !keep.has(id));
}
function releasePath(s: GameState, cars: DistrictWagon[]) {
  const through = cars.find((w) => w.destination !== s.levelId);
  if (through) return through.transfer!.path;
  const d = operatingRegion(s).distribution;
  const next = stopRoutes(d, s.levelId!).find(
    (p) => p.length === 2 && serviceNeeded(s, p[1]),
  );
  return next ?? [s.levelId!];
}
function length(cars: Vehicle[]) {
  return cars.reduce((n, v) => n + v.length + COUPLER_GAP, -COUPLER_GAP);
}
function offered(
  s: GameState,
  peer: string,
  service: Vehicle[],
  limit: number,
  slots: number,
) {
  if (slots <= 0 || neighbourWait(peer, s.time, s)) return [];
  return planFreightWagons(
    s,
    'bezirk-' + s.transfers.serial,
    length(service),
    limit,
    (t) => t.from === peer,
    { classKey: '', maxWagons: slots },
  );
}
function asVehicle(w: DistrictWagon) {
  const v = importVehicle('dg-' + w.id, w.model, w.brakeCab);
  v.load = w.amount;
  return v;
}
function fitGroups(
  s: GameState,
  service: Vehicle[],
  pool: DistrictWagon[],
  max: number,
) {
  const r = operatingRegion(s);
  let onward = length(service);
  const cars: DistrictWagon[] = [];
  for (const w of pool) {
    if (cars.length >= max) break;
    if (w.destination !== s.levelId) {
      const next = onward + w.length + COUPLER_GAP;
      if (next > receivingLength(r, w.destination!)) continue;
      onward = next;
    }
    cars.push(w);
  }
  return cars;
}
function allocate(
  s: GameState,
  peer: string,
  pool: DistrictWagon[],
  service: Vehicle[],
) {
  const r = operatingRegion(s),
    d = r.distribution;
  const portal = requireNeighbourPortal(s.network, peer, 'inbound');
  const limit = Math.min(receivingLength(r, s.levelId!), portal.zone);
  const rule = transferBrakeRule(s, peer, 'inbound');
  const max = Math.min(d.maxWagons, transferFleet(s).maxWagons);
  const cars = fitGroups(s, service, pool, max);
  const base = [...service, ...cars.map(asVehicle)];
  while (length(base) > limit && cars.length) {
    cars.pop();
    base.pop();
  }
  const plans = offered(s, peer, base, limit, max - cars.length);
  for (;;) {
    try {
      const wagons = brakeFreightPlan(s, plans, base, [], limit, rule);
      return { cars, wagons };
    } catch (error) {
      if (!cars.length) throw error;
      cars.pop();
      base.pop();
    }
  }
}
export function planCollection(s: GameState, peer: string, returning: boolean) {
  const pool = returning
    ? []
    : queuedCars(s).filter((w) => w.transfer!.release <= s.time);
  const path = returning ? [s.levelId!] : releasePath(s, pool);
  const cars = pool
    .filter((w) => path.includes(w.destination!))
    .sort(
      (a, b) => path.indexOf(b.destination!) - path.indexOf(a.destination!),
    );
  const fleet = collectionFleet(s).map((v) => s.vehicles[v.id] ?? v);
  return { path, fleet, ...allocate(s, peer, cars, fleet) };
}
export function collectOrders(
  s: GameState,
  peer: string,
  plans: PlannedFreightWagon[],
) {
  if (!plans.length) return [];
  const neighbourId = freightNeighbours(s).find((id) => id === peer);
  if (!neighbourId) throw Error('Fehlender Übergabepartner · ' + peer);
  const id = (s.transfers.pickups.at(-1)?.id ?? 0) + 1;
  const pickup = {
    id,
    tripId: 'bezirk-' + id,
    neighbourId,
    wagons: plans.map((p, i) => ({ ...p.spec, slot: i + 1 })),
  };
  s.transfers.pickups.push(pickup);
  return installPickup(s, pickup, plans);
}
