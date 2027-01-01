import type { GameState } from '../shared/types';
import type { DistrictWagon } from '../shared/district-freight';
import { stopRoutes } from '../levels/regions/routes';
import { operatingRegion } from '../levels/regions';
import {
  VISIT_ENGINE,
  VISIT_VAN,
  collectionFleet,
} from '../simulation/collection-plan';
import { industry } from '../simulation/industries';

export function visitingFleet(s: GameState) {
  if (!s.region?.dispatch || !s.vehicles[VISIT_ENGINE]) return {};
  return Object.fromEntries(collectionFleet(s).map((v) => [v.id, v]));
}
function knownPath(s: GameState, path: string[]) {
  const d = operatingRegion(s).distribution;
  return (
    Array.isArray(path) &&
    stopRoutes(d, s.levelId!).some(
      (p) => p.length === path.length && p.every((id, i) => path[i] === id),
    )
  );
}
function checkTransit(s: GameState, w: DistrictWagon) {
  const t = w.transfer!;
  if (
    !s.region?.dispatch ||
    !knownPath(s, t.path) ||
    !Number.isFinite(t.release) ||
    !w.destination ||
    !t.path.includes(w.destination) ||
    !!w.transport !== (w.destination === s.levelId)
  )
    throw Error('Ungültiger Laufweg der Wagengruppe.');
  if (!w.vehicleId || w.delivered !== undefined || w.transport) return;
  const v = s.vehicles[w.vehicleId];
  if (
    !s.region.dispatch.visit?.through.includes(v.id) ||
    v.load !== w.amount ||
    v.cargo !== w.commodity ||
    v.orderId !== null ||
    v.destination !== industry(w.destination, s).name + ' · Durchgang'
  )
    throw Error('Durchgangswagen ohne passende Ladung.');
}
export function validateCollection(s: GameState, base: GameState) {
  const d = s.region?.dispatch;
  if (
    !!d !== !!base.region?.dispatch ||
    (d &&
      (!Number.isFinite(d.ready) ||
        !Number.isFinite(d.available) ||
        (d.urgent !== undefined && d.urgent !== true)))
  )
    throw Error('Ungültige Disposition.');
  const wagons = s.region!.district!.trains.flatMap((t) => t.wagons);
  for (const w of wagons) if (w.transfer) checkTransit(s, w);
  if (d?.visit) validateVisit(s, wagons);
}
function validateVisit(s: GameState, wagons: DistrictWagon[]) {
  const v = s.region!.dispatch!.visit!;

  const ids = [...v.drop, ...v.through, VISIT_ENGINE, VISIT_VAN];
  if (
    !knownPath(s, v.path) ||
    typeof v.returning !== 'boolean' ||
    !Number.isFinite(v.arrival) ||
    new Set(ids).size !== ids.length ||
    ids.some((id) => !s.vehicles[id]) ||
    v.through.some(
      (id) =>
        !wagons.some(
          (w) =>
            w.vehicleId === id &&
            w.transfer &&
            w.delivered === undefined &&
            w.destination === v.path[1],
        ),
    )
  )
    throw Error('Ungültiger Wagenzettel der Bezirksübergabe.');
}

export function validCalls(
  s: GameState,
  t: import('../shared/types').TransferTrip,
) {
  if (
    t.exchangeUntil !== undefined &&
    (t.locomotiveId !== VISIT_ENGINE || !Number.isFinite(t.exchangeUntil))
  )
    return false;
  if (!t.calls) return t.served === undefined;
  if (!Array.isArray(t.calls) || !validCuts(s, t)) return false;
  if (!s.region || !t.calls.length || t.calls[0].station !== t.neighbourId)
    return false;
  const d = operatingRegion(s).distribution;
  if (
    s.levelId !== d.hub ||
    !Number.isInteger(t.served ?? 0) ||
    (t.served ?? 0) < 0 ||
    (t.served ?? 0) > t.calls.length
  )
    return false;
  return validItinerary(s, t.calls);
}
function validItinerary(
  s: GameState,
  calls: NonNullable<import('../shared/types').TransferTrip['calls']>,
) {
  const d = operatingRegion(s).distribution;
  const valid = [...Object.values(d.paths), ...(d.alternatives ?? [])].some(
    (p) => {
      const path = [...p, ...p.slice(0, -1).reverse()];
      return (
        path.length === calls.length &&
        path.every((id, i) => calls[i].station === id)
      );
    },
  );
  return (
    valid &&
    calls.every(
      (call, i) =>
        Number.isFinite(call.arrival) &&
        Number.isFinite(call.departure) &&
        call.arrival <= call.departure &&
        (!i || calls[i - 1].departure <= call.arrival),
    )
  );
}

function validCuts(s: GameState, t: import('../shared/types').TransferTrip) {
  const used = new Set<string>();
  for (const [i, call] of t.calls!.entries()) {
    if (call.parked === undefined) continue;
    const cut = s.consists.find((c) => c.id === call.parked);
    if (
      !cut ||
      used.has(cut.id) ||
      cut.offstage !== t.portalId ||
      t.phase !== 'departed' ||
      i >= (t.served ?? 0) ||
      i >= Math.floor(t.calls!.length / 2) ||
      cut.vehicleIds.some(
        (id) => s.vehicles[id].kind !== 'wagon' || s.vehicles[id].load > 0,
      )
    )
      return false;
    used.add(cut.id);
  }
  return true;
}
