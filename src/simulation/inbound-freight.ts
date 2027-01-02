import type { Consist, GameState, TransferTrip } from '../shared/types';
import { industry } from './industries';
import {
  announce,
  directionOf,
  nextTrain,
  districtRun,
} from './transfer-depart';
import { inboundRun } from './line-run';
import { driveOffstage } from './line-supplies';
import {
  approveReport,
  returnFormation,
  transferBrakeRule,
} from './transfer-formation';
import { manBrakesUpTo } from './brake-manning';
import { requireNeighbourPortal } from './neighbour-connection';
import { offstageAt } from './portals';
import { parked } from './level-kit';
import { consistLength } from './track';
export function stageInbound(
  s: GameState,
  peer: string,
  ids: string[],
  dg?: { number: number; due: number },
) {
  const portal = requireNeighbourPortal(s.network, peer, 'inbound');
  const c = parked(
    'bezirk-' + s.nextId++,
    ids,
    portal.position.edgeId,
    0,
    dg ? 'Dg bereit' : 'Übergabe bereit',
  );
  Object.assign(c, offstageAt(portal, consistLength(s, c)));
  c.movementMode = 'train';
  const direction = directionOf(s, portal.id);
  const travel = direction === 'west' ? 'east' : 'west';
  c.train = dg ? districtRun(s, dg.number) : nextTrain(s, c, travel);
  const formation = inboundFormation(s, ids, peer);
  const run = inboundRun(s, c, portal.id, formation.brakemen);
  const arrival = s.time + run.seconds;
  const trip = inboundTrip(s, c, peer, portal.id, formation, arrival);
  s.consists.push(c);
  s.transfers.trips.push(trip);
  if (!dg) driveOffstage(s, c, run, 'von ' + industry(peer, s).name);
  announce(s, c.train, dg?.due ?? arrival);
  return { c, trip, arrival };
}
function inboundFormation(s: GameState, ids: string[], peer: string) {
  const men =
    manBrakesUpTo(
      ids.map((id) => s.vehicles[id]),
      transferBrakeRule(s, peer, 'inbound'),
    ) ?? [];
  const report = returnFormation(
    s,
    { neighbourId: peer, locomotiveId: ids[0] },
    ids.slice(1),
    men,
  );
  const formation = approveReport(report);
  formation.settled = true;
  return formation;
}
function inboundTrip(
  s: GameState,
  c: Consist,
  peer: string,
  portalId: string,
  formation: TransferTrip['formation'],
  arrival: number,
): TransferTrip {
  return {
    id: 'uebergabe-' + s.transfers.serial,
    phase: 'returning',
    locomotiveId: c.vehicleIds[0],
    consistId: c.id,
    neighbourId: peer,
    portalId,
    direction: directionOf(s, portalId),
    train: c.train!,
    formation,
    offered: false,
    orderedAt: s.time,
    departedAt: s.time,
    arrivedAt: s.time,
    returnAt: arrival,
    waitReason: '',
  };
}
