import { operatingRegion } from '../levels/regions';
import { watchNeighbourStock } from './neighbour-stock-notice';
import { pruneEmptyConsists } from './track';
import { requireNeighbourPortal } from './neighbour-connection';
import { localName } from './level-services';
import type {
  Consist,
  GameState,
  TransferFormationApproval,
  TransferTrip,
} from '../shared/types';
import { approveReport, returnFormation } from './transfer-formation';
import { settleTransferFine } from './transfer-formation-notice';
import { settleTransferCrew } from './transfer-crew-cost';
import { announceTrainCall } from './radio';
import { inboundRun } from './line-run';
import { driveOffstage } from './line-supplies';
import { consistsAt, stationById } from './neighbour-stock';
import { offstageAt, portalById } from './portals';
import { COUPLER_GAP } from './track';
import { announce, nextTrain, openTrip } from './transfer-depart';
import { trainLabel } from './train-numbers';
import { neighbourWait } from './industries';
import { remainingYardLength } from './neighbour-yard-work';
import { yardRouteFree } from './neighbour-yard-routes';
import { releasePickupWagons, tripWagons } from './transfer-pickup';
import { satisfiesWagonNeed } from './transfer-wagon-need';
import { recordDeparture } from './timetable';
import { clock } from './special-trains';
import { boughtAt, takePurchases, withPurchases } from './purchase-pickup';

function lengthOf(s: GameState, ids: string[]) {
  return ids.reduce(
    (n, id, i) => n + s.vehicles[id].length + (i ? COUPLER_GAP : 0),
    0,
  );
}

function takeable(s: GameState, { neighbourId }: TransferTrip, ids: string[]) {
  const here = consistsAt(s, neighbourId).flatMap((c) => c.vehicleIds);
  return (
    new Set(ids).size === ids.length &&
    ids.every(
      (id) =>
        here.includes(id) &&
        (s.vehicles[id].kind !== 'locomotive' || boughtAt(s, neighbourId, id)),
    )
  );
}

export function returnReason(
  s: GameState,
  trip: TransferTrip | null,
  wagonIds: string[],
) {
  if (trip?.phase !== 'arrived')
    return 'Die Lok muss im Nachbarbahnhof angekommen sein.';
  if (!takeable(s, trip, wagonIds))
    return 'Nur Wagen aus diesem Nachbarbahnhof mitnehmen.';
  if (
    wagonIds.length &&
    trip.draft?.need &&
    !satisfiesWagonNeed(s, wagonIds, trip.draft.need)
  )
    return 'Wartet auf die angeforderten Wagen für die Rückfahrt.';
  if (!returnYardRouteFree(s, trip, wagonIds))
    return 'Rangierweg für die Rückfahrt belegt.';
  const wait = waitForUnloading(s, trip, wagonIds);
  if (wait) return wait;
  const room = returnRoom(s, trip, wagonIds);
  if (lengthOf(s, [trip.locomotiveId, ...wagonIds]) > room)
    return `Der Zug darf höchstens ${room} m lang sein.`;
  return null;
}

function returnRoom(s: GameState, trip: TransferTrip, ids: string[]) {
  const portal = requireNeighbourPortal(s.network, trip.neighbourId, 'inbound');
  const portalRoom = trip.calls
    ? Math.min(portal.zone, operatingRegion(s).distribution.maxLength)
    : offstageAt(portal).head;
  const track = trip.tracks?.receiving;
  if (!track) return portalRoom;
  const current = s.consists.find((c) => c.id === trip.consistId);
  const leaving = s.transfers.parkedWagons
    .filter(
      (w) =>
        w.neighbourId === trip.neighbourId &&
        w.track === track &&
        ids.includes(w.vehicleId),
    )
    .map((w) => w.vehicleId);
  const rest =
    current?.vehicleIds.filter(
      (id) => id !== trip.locomotiveId && !ids.includes(id),
    ) ?? [];
  const usable =
    remainingYardLength(s, trip, track) +
    lengthOf(s, leaving) -
    lengthOf(s, rest);
  return Math.max(0, Math.min(portalRoom, usable));
}

function returnYardRouteFree(s: GameState, trip: TransferTrip, ids: string[]) {
  const receiving = trip.tracks?.receiving;
  return s.transfers.parkedWagons.every(
    (w) =>
      !ids.includes(w.vehicleId) ||
      (!w.move &&
        (!receiving || yardRouteFree(s, trip.neighbourId, w.track, receiving))),
  );
}

function waitForUnloading(
  s: GameState,
  trip: TransferTrip,
  wagonIds: string[],
) {
  const wait = trip.draft ? null : neighbourWait(trip.neighbourId, s.time, s);
  if (
    wait &&
    tripWagons(s, trip).some(
      (id) => !wagonIds.includes(id) && s.vehicles[id].load > 0,
    )
  )
    return wait;
  return null;
}

function parked(s: GameState, trip: TransferTrip, ids: string[]): Consist {
  const start = offstageAt(
    portalById(s.network, trip.portalId),
    lengthOf(s, ids),
  );
  const name = stationById(s.network, trip.neighbourId)!.name;
  return {
    id: `c${s.nextId++}`,
    vehicleIds: ids,
    ...start,
    target: null,
    speed: 0,
    acceleration: 0,
    stopReason: 'destination',
    movementMode: 'shunt',
    status: `Abgestellt · ${name}`,
  };
}

export function setOutWagons(s: GameState, trip: TransferTrip, c: Consist) {
  const ids =
    trip.note
      ?.filter((wagon) => wagon.setOut)
      .map((wagon) => wagon.vehicleId) ?? [];
  if (!ids.length || !trip.tracks?.setOut) return;
  const track = trip.tracks.setOut;
  c.vehicleIds = c.vehicleIds.filter((id) => !ids.includes(id));
  s.consists.push(parked(s, trip, ids));
  for (const vehicleId of ids) delete s.transfers.wagonDestinations[vehicleId];
  placeWagons(s, trip.neighbourId, track, ids);
}

function placeWagons(
  s: GameState,
  neighbourId: string,
  track: string,
  ids: string[],
) {
  watchNeighbourStock(s, neighbourId, () => {
    for (const vehicleId of ids)
      s.transfers.parkedWagons.push({ neighbourId, track, vehicleId });
  });
}

export function parkRemainder(s: GameState, trip: TransferTrip, ids: string[]) {
  s.consists.push(parked(s, trip, ids));
  const track = trip.tracks?.receiving;
  if (track) placeWagons(s, trip.neighbourId, track, ids);
}

function compose(s: GameState, trip: TransferTrip, wagonIds: string[]) {
  const c = s.consists.find((x) => x.id === trip.consistId)!;
  const rest = c.vehicleIds.filter(
    (id) => id !== trip.locomotiveId && !wagonIds.includes(id),
  );
  for (const other of consistsAt(s, trip.neighbourId))
    if (other !== c)
      other.vehicleIds = other.vehicleIds.filter(
        (id) => !wagonIds.includes(id),
      );
  pruneEmptyConsists(s);
  if (rest.length) parkRemainder(s, trip, rest);
  const portal = requireNeighbourPortal(s.network, trip.neighbourId, 'inbound');
  trip.portalId = portal.id;
  c.vehicleIds = [trip.locomotiveId, ...wagonIds];
  Object.assign(c, offstageAt(portal, lengthOf(s, c.vehicleIds)));
  s.transfers.parkedWagons = s.transfers.parkedWagons.filter(
    (w) => !wagonIds.includes(w.vehicleId),
  );
  c.movementMode = 'train';
  return c;
}

function approveReturn(
  s: GameState,
  trip: TransferTrip | null,
  wagonIds: string[],
  approval?: TransferFormationApproval,
) {
  const view = trip ? withPurchases(s, trip.neighbourId, wagonIds) : s;
  const reason = returnReason(view, trip, wagonIds);
  if (reason) throw Error(reason);
  return approveReport(
    returnFormation(view, trip!, wagonIds, approval?.brakemen),
    approval,
  );
}

export function returnTransfer(
  s: GameState,
  locomotiveId: string,
  wagonIds: string[],
  approval?: TransferFormationApproval,
) {
  const trip = openTrip(s, locomotiveId);
  const formation = approveReturn(s, trip, wagonIds, approval);
  takePurchases(s, trip!.neighbourId, wagonIds);
  if (!trip!.draft) releasePickupWagons(s, trip!, wagonIds);
  const c = compose(s, trip!, wagonIds);
  const back = trip!.direction === 'east' ? 'west' : 'east';
  c.train = nextTrain(s, c, back);
  const run = inboundRun(s, c, trip!.portalId);
  if (!trip!.draft) driveOffstage(s, c, run, 'nach ' + localName(s));
  Object.assign(trip!, {
    train: c.train,
    phase: 'returning',
    returnAt: s.time + run.seconds,
    ...(trip!.draft ? { returnDeparted: false } : {}),
    waitReason: '',
    formation,
  });
  if (!trip!.draft) settleReturn(s, trip!, wagonIds);
  announceReturn(s, trip!, c);
}

export function markReturnDeparture(
  s: GameState,
  trip: TransferTrip,
  c: Consist,
  arrived: boolean,
) {
  if (
    trip.returnDeparted ||
    (!arrived &&
      !s.lineBlocks.some((l) =>
        l.trains.some(
          (train) => train.consistId === c.id && train.direction === 'inbound',
        ),
      ))
  )
    return;
  trip.returnDeparted = true;
  const run = inboundRun(s, c, trip.portalId);
  trip.returnAt = s.time + run.seconds;
  driveOffstage(s, c, run, 'nach ' + localName(s));
  settleReturn(s, trip, c.vehicleIds.slice(1));
  recordDeparture(s, 'freight', c);
}

function settleReturn(s: GameState, trip: TransferTrip, wagonIds: string[]) {
  const report = returnFormation(s, trip, wagonIds, trip.formation.brakemen);
  settleTransferFine(s, trip, report);
  settleTransferCrew(s, trip, report.brakemen);
  trip.formation.settled = true;
}

function announceReturn(s: GameState, trip: TransferTrip, c: Consist) {
  announce(
    s,
    c.train!,
    trip.draft ? null : trip.returnAt,
    c.train?.category === 'Lz' && trip.draft?.need
      ? null
      : (trip.draft?.returnDeparture ?? null),
  );
  const train = trainLabel(c.train),
    eta = `, Ankunft gegen ${clock(trip.returnAt!)}`;
  announceTrainCall(s, trip.neighbourId, c, train, '', eta);
}
