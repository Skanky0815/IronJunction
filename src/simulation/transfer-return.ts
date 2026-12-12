import type {
  Consist,
  GameState,
  TransferFormationApproval,
  TransferTrip,
} from '../shared/types';
import { approveReport, returnFormation } from './transfer-formation';
import { settleTransferFine } from './transfer-formation-notice';
import { settleTransferCrew } from './transfer-crew-cost';
import { dispatcherCall, radio, voiced } from './radio';
import { inboundRun } from './line-run';
import { driveOffstage } from './line-supplies';
import { consistsAt, stationById } from './neighbour-stock';
import { offstageAt, portalById } from './portals';
import { COUPLER_GAP } from './track';
import { announce, nextTrain, openTrip } from './transfer-depart';
import { trainLabel } from './train-numbers';
import { neighbourWait } from './industries';
import { releasePickupWagons, tripWagons } from './transfer-pickup';
import { clock } from './special-trains';

function lengthOf(s: GameState, ids: string[]) {
  return ids.reduce(
    (n, id, i) => n + s.vehicles[id].length + (i ? COUPLER_GAP : 0),
    0,
  );
}

export function returnReason(
  s: GameState,
  trip: TransferTrip | null,
  wagonIds: string[],
) {
  if (trip?.phase !== 'arrived')
    return 'Die Lok muss im Nachbarbahnhof angekommen sein.';
  const here = consistsAt(s, trip.neighbourId).flatMap((c) => c.vehicleIds);
  if (
    new Set(wagonIds).size !== wagonIds.length ||
    wagonIds.some(
      (id) => !here.includes(id) || s.vehicles[id].kind === 'locomotive',
    )
  )
    return 'Nur Wagen aus diesem Nachbarbahnhof mitnehmen.';
  const wait = neighbourWait(trip.neighbourId, s.time);
  if (
    wait &&
    tripWagons(s, trip).some(
      (id) => !wagonIds.includes(id) && s.vehicles[id].load > 0,
    )
  )
    return wait;
  const room = offstageAt(portalById(s.network, trip.portalId)).head;
  if (lengthOf(s, [trip.locomotiveId, ...wagonIds]) > room)
    return `Der Zug darf höchstens ${room} m lang sein.`;
  return null;
}

function parked(s: GameState, trip: TransferTrip, ids: string[]): Consist {
  const start = offstageAt(portalById(s.network, trip.portalId));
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
  s.consists = s.consists.filter((x) => x.vehicleIds.length);
  if (rest.length) s.consists.push(parked(s, trip, rest));
  Object.assign(c, offstageAt(portalById(s.network, trip.portalId)));
  c.vehicleIds = [trip.locomotiveId, ...wagonIds];
  c.movementMode = 'train';
  return c;
}

export function returnTransfer(
  s: GameState,
  locomotiveId: string,
  wagonIds: string[],
  approval?: TransferFormationApproval,
) {
  const trip = openTrip(s, locomotiveId);
  const reason = returnReason(s, trip, wagonIds);
  if (reason) throw Error(reason);
  const formation = approveReport(
    returnFormation(s, trip!, wagonIds, approval?.brakemen),
    approval,
  );
  releasePickupWagons(s, trip!, wagonIds);
  const c = compose(s, trip!, wagonIds);
  const back = trip!.direction === 'east' ? 'west' : 'east';
  c.train = nextTrain(s, c, back);
  const run = inboundRun(s, c, trip!.portalId);
  driveOffstage(s, c, run, 'nach Falkenried');
  Object.assign(trip!, {
    train: c.train,
    phase: 'returning',
    returnAt: s.time + run.seconds,
    waitReason: '',
    formation,
  });
  settleReturn(s, trip!, wagonIds);
  announceReturn(s, trip!, c);
}

function settleReturn(s: GameState, trip: TransferTrip, wagonIds: string[]) {
  const report = returnFormation(s, trip, wagonIds, trip.formation.brakemen);
  settleTransferFine(s, trip, report);
  settleTransferCrew(s, trip, report.brakemen);
  trip.formation.settled = true;
}

function announceReturn(s: GameState, trip: TransferTrip, c: Consist) {
  announce(s, c.train!, trip.returnAt);
  const train = trainLabel(c.train),
    eta = `, Ankunft gegen ${clock(trip.returnAt!)}`;
  radio(
    s,
    voiced(dispatcherCall(s, trip.neighbourId, c), 'train-announce', {
      train,
      via: '',
      eta,
    }),
    `Ich schicke ${train} in deine Richtung${eta}.`,
  );
}
