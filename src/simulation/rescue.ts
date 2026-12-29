import type {
  Consist,
  GameState,
  TransferTrip,
  Vehicle,
} from '../shared/types';
import { t11Profile } from '../shared/cab-profile';
import { emit } from './engine-events';
import { book } from './ledger';
import { inboundRun } from './line-run';
import { linkedPartner } from './linked-trip';
import { defectOf, wearsOut } from './locomotive-condition';
import {
  requireNeighbourPortal,
  neighbourPortal,
} from './neighbour-connection';
import { neighbourStations, stationById } from './neighbour-stock';
import { offstageAt } from './portals';
import { announceTrainCall } from './radio';
import { stationEngine } from './station-stock';
import { clock } from './special-trains';
import { announce, directionOf, nextTrain } from './transfer-depart';
import { trainLabel } from './train-numbers';

export const RESCUE_FEE = 150;
export const RESCUE_PREPARATION = 300;

export function rescueEngine(neighbourId: string): Vehicle {
  const v = stationEngine(
    `leihlok-${neighbourId}`,
    t11Profile.model,
    'T 11 · 7599',
  );
  return { ...v, loan: neighbourId, operatingCost: 0 };
}

export function loanEngine(s: GameState) {
  return Object.values(s.vehicles).find((v) => v.loan) ?? null;
}

export function strandedLocomotives(s: GameState) {
  return Object.values(s.vehicles).filter((v) => wearsOut(v) && defectOf(v));
}

export function rescueStations(s: GameState) {
  return neighbourStations(s.network).filter(
    ({ id }) =>
      !linkedPartner(s, id) && !!neighbourPortal(s.network, id, 'inbound'),
  );
}

export function rescueReason(s: GameState, neighbourId: string) {
  if (!stationById(s.network, neighbourId))
    return 'Unbekannter Nachbarbahnhof.';
  if (linkedPartner(s, neighbourId))
    return 'Den Bahnhof deines Mitspielers kannst du nicht um eine Lok bitten.';
  if (!neighbourPortal(s.network, neighbourId, 'inbound'))
    return 'Von dort führt kein Gleis hierher.';
  if (loanEngine(s)) return 'Eine Abschlepplok ist bereits angefordert.';
  if (!strandedLocomotives(s).length)
    return 'Keine deiner Loks ist liegen geblieben.';
  return null;
}

function waitingConsist(s: GameState, v: Vehicle, neighbourId: string) {
  const portal = requireNeighbourPortal(s.network, neighbourId, 'inbound');
  const c: Consist = {
    id: `c${s.nextId++}`,
    vehicleIds: [v.id],
    ...offstageAt(portal),
    target: null,
    speed: 0,
    acceleration: 0,
    stopReason: 'destination',
    movementMode: 'train',
    status: `Abgestellt · ${stationById(s.network, neighbourId)!.name}`,
  };
  s.consists.push(c);
  return c;
}

const LIGHT_ENGINE = {
  key: 'lz',
  brakemen: [],
  crewCost: 0,
  acceptViolations: false,
  settled: true,
};

type Inbound = Pick<
  TransferTrip,
  'neighbourId' | 'portalId' | 'direction' | 'train'
>;

function inboundTrip(
  s: GameState,
  c: Consist,
  way: Inbound,
  returnAt: number,
  readyAt: number,
): TransferTrip {
  return {
    ...way,
    formation: { ...LIGHT_ENGINE, brakemen: [] },
    id: `uebergabe-${s.transfers.serial}`,
    consistId: c.id,
    locomotiveId: c.vehicleIds[0],
    phase: 'returning',
    offered: false,
    orderedAt: s.time,
    departedAt: s.time,
    arrivedAt: s.time,
    returnAt,
    readyAt,
    waitReason: '',
  };
}

export function sendInbound(
  s: GameState,
  v: Vehicle,
  neighbourId: string,
  wait: number,
) {
  const c = waitingConsist(s, v, neighbourId);
  const portalId = c.offstage!;
  const direction = directionOf(s, portalId);
  const train = nextTrain(s, c, direction === 'east' ? 'west' : 'east');
  c.train = train;
  const run = inboundRun(s, c, portalId);
  const readyAt = s.time + wait;
  const returnAt = readyAt + run.seconds;
  const way = { neighbourId, portalId, direction, train };
  s.transfers.trips.push(inboundTrip(s, c, way, returnAt, readyAt));
  announce(s, train, returnAt);
  const eta = `, Ankunft gegen ${clock(returnAt)}`;
  announceTrainCall(s, neighbourId, c, trainLabel(train), '', eta);
  return { c, run };
}

export function requestRescue(s: GameState, neighbourId: string) {
  const reason = rescueReason(s, neighbourId);
  if (reason) throw Error(reason);
  const v = rescueEngine(neighbourId);
  s.vehicles[v.id] = v;
  sendInbound(s, v, neighbourId, RESCUE_PREPARATION);
  const name = stationById(s.network, neighbourId)!.name;
  book(s, 'Reparatur', -RESCUE_FEE, `Abschlepplok aus ${name}`);
  emit(s, `Abschlepplok in ${name} angefordert.`);
}
