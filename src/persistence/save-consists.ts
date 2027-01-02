import { privateWagon } from '../shared/private-wagons';
import { A2_MODEL, a2Variant } from '../shared/a2';
import { MAINTENANCE } from '../simulation/maintenance';
import { matchesAdministration } from '../simulation/world-fleet';
import { validateCoalService } from './save-coal-service';
import type { Consist, GameState, Leg, Vehicle } from '../shared/types';
import { canService, SERVICE_DURATION } from '../simulation/service';
import { supplyCapacity } from '../simulation/locomotive-classes';
import { consistLength, occupancy, pathLength } from '../simulation/track';
import { crossingOccupants } from '../simulation/signalling-conflicts';
import { SERVICE_BRAKE } from '../simulation/motion';
import { validTrouble } from './save-damage';
import { shape, type SaveContext } from './save-shape';

function invalidConsist(c: Consist, seen: Set<string>) {
  return (
    seen.has(c.id) ||
    !c.vehicleIds.length ||
    !c.path.length ||
    c.speed < 0 ||
    !['shunt', 'train'].includes(c.movementMode) ||
    c.acceleration < -SERVICE_BRAKE - 1e-6 ||
    c.acceleration > 0.6 + 1e-6 ||
    !['destination', 'occupied', 'manual', 'signal'].includes(c.stopReason) ||
    (c.target === null && (c.speed !== 0 || c.acceleration !== 0))
  );
}

function invalidPlan(s: GameState, c: Consist) {
  return (
    c.plan !== undefined &&
    (!shape(c.plan, { edgeId: '', distance: 0 }) ||
      !s.network.edges[c.plan.edgeId] ||
      c.plan.distance < 0 ||
      c.plan.distance > s.network.edges[c.plan.edgeId].geometry.length ||
      c.target !== null)
  );
}

function serviceDuration(service: NonNullable<Consist['service']>) {
  if (service.maintenance) return MAINTENANCE.duration;
  return service.coal?.duration ?? SERVICE_DURATION[service.kind];
}

function validateService(s: GameState, c: Consist) {
  if (c.service === undefined) return;
  if (
    !shape(c.service, { kind: '', remaining: 0 }) ||
    !Object.hasOwn(SERVICE_DURATION, c.service.kind) ||
    c.service.remaining <= 0 ||
    c.service.remaining > serviceDuration(c.service) ||
    (c.service.maintenance !== undefined &&
      (c.service.maintenance !== true || c.service.kind !== 'repair'))
  )
    throw Error('Ungültiger Lokdienst.');
  validateCoalService(s, c);
  const copy = { ...c };
  delete copy.service;
  if (canService(s, copy, c.service.kind, true) || c.plan)
    throw Error('Lokdienst außerhalb der Lokstation.');
}

function invalidWagonIdentity(v: Vehicle, b: Vehicle) {
  if (privateWagon(b.model)) {
    if (v.owner !== b.owner || v.cargo !== b.cargo || v.load !== b.load)
      return true;
  } else if (b.model !== A2_MODEL || !a2Variant(b.administration)) return false;
  return (
    v.number !== b.number ||
    v.weight !== b.weight ||
    v.maxSpeed !== b.maxSpeed ||
    v.capacity !== b.capacity
  );
}

function invalidSupplies(v: Vehicle, base: Vehicle) {
  const capacity = supplyCapacity(v);
  return (
    !Number.isFinite(v.sand) ||
    v.sand < 0 ||
    v.sand > capacity.sand ||
    v.water < 0 ||
    v.water > Math.max(capacity.water, base.water) ||
    v.fuel < 0 ||
    v.fuel > Math.max(capacity.fuel, base.fuel)
  );
}

function invalidVehicle(v: Vehicle, b: Vehicle, s: GameState) {
  return (
    invalidWagonIdentity(v, b) ||
    v.length !== b.length ||
    v.kind !== b.kind ||
    v.homeStation !== b.homeStation ||
    !validTrouble(v, b) ||
    !matchesAdministration(v, b, s) ||
    v.model !== b.model ||
    v.brakeCab !== b.brakeCab ||
    v.livery !== b.livery ||
    v.weathering !== b.weathering ||
    ![1, -1].includes(v.facing) ||
    [v.slagKg, v.smokeboxKg].some(
      (kg) =>
        kg !== undefined &&
        (v.kind !== 'locomotive' || !Number.isFinite(kg) || kg < 0),
    ) ||
    invalidSupplies(v, b) ||
    v.load < 0 ||
    v.load > v.capacity ||
    v.condition < 0 ||
    v.condition > 100
  );
}

function validateVehicle(ctx: SaveContext, id: string, ids: Set<string>) {
  if (ids.has(id) || !ctx.knownVehicles[id])
    throw Error('Doppelte oder unbekannte Fahrzeugidentität.');
  ids.add(id);
  if (invalidVehicle(ctx.s.vehicles[id], ctx.knownVehicles[id], ctx.s))
    throw Error('Ungültiges Fahrzeug.');
}

function validateLink(s: GameState, prev: Leg, l: Leg) {
  const p = s.network.edges[prev.edgeId],
    e = s.network.edges[l.edgeId];
  if (
    (prev.direction === 1 ? p.to : p.from) !==
    (l.direction === 1 ? e.from : e.to)
  )
    throw Error('Unterbrochener Gleispfad.');
  const nodeId = prev.direction === 1 ? p.to : p.from;
  const sw = s.network.switches.find((x) => x.nodeId === nodeId);
  if (sw && prev.edgeId !== sw.stem && l.edgeId !== sw.stem)
    throw Error('Ungültiger Weichenübergang im Spielstand.');
}

function validatePath(s: GameState, c: Consist) {
  for (let i = 0; i < c.path.length; i++) {
    const l = c.path[i];
    if (!s.network.edges[l.edgeId] || ![1, -1].includes(l.direction))
      throw Error('Ungültiger Gleispfad.');
    if (i > 0) validateLink(s, c.path[i - 1], l);
  }
}

function validateBounds(s: GameState, c: Consist) {
  if (
    c.head < consistLength(s, c) - 1e-6 ||
    c.head > pathLength(s.network, c.path) + 1e-6 ||
    (c.target !== null &&
      (c.target < c.head || c.target > pathLength(s.network, c.path)))
  )
    throw Error('Verband außerhalb des Gleises.');
}

function validateConsist(
  ctx: SaveContext,
  c: Consist,
  consists: Set<string>,
  ids: Set<string>,
) {
  if (invalidConsist(c, consists)) throw Error('Ungültiger Verband.');
  if (invalidPlan(ctx.s, c)) throw Error('Ungültiges vorgemerktes Fahrziel.');
  validateService(ctx.s, c);
  consists.add(c.id);
  for (const id of c.vehicleIds) validateVehicle(ctx, id, ids);
  validatePath(ctx.s, c);
  validateBounds(ctx.s, c);
}

function validateStock({ s, knownVehicles }: SaveContext, ids: Set<string>) {
  if (
    ids.size !== Object.keys(knownVehicles).length ||
    Object.keys(s.vehicles).length !== Object.keys(knownVehicles).length
  )
    throw Error('Fahrzeugbestand unvollständig.');
}

function validateOverlaps(s: GameState) {
  const occ = occupancy(s);
  for (let i = 0; i < occ.length; i++)
    for (let j = i + 1; j < occ.length; j++) {
      const a = occ[i],
        b = occ[j];
      if (
        a.vehicleId !== b.vehicleId &&
        a.edgeId === b.edgeId &&
        Math.min(a.high, b.high) - Math.max(a.low, b.low) > 1e-6
      )
        throw Error('Überlappende Fahrzeuge.');
    }
}

function validateCrossings(s: GameState) {
  for (const crossing of s.network.crossings)
    if (
      new Set(crossingOccupants(s, crossing).map((o) => o.consistId)).size > 1
    )
      throw Error(
        'Mehrere Verbände im gemeinsamen Kreuzungsbereich. Originalspielstand bleibt erhalten.',
      );
}

export function validateConsists(ctx: SaveContext) {
  const ids = new Set<string>(),
    consists = new Set<string>();
  for (const c of ctx.s.consists) validateConsist(ctx, c, consists, ids);
  validateStock(ctx, ids);
  validateOverlaps(ctx.s);
  validateCrossings(ctx.s);
}
