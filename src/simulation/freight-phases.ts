import { deliverToNeighbour } from './economy-wagons';
import { BEYOND_SHUNT_LIMIT, hasShuntPermit } from './shunt-permits';
import type { Consist, GameState } from '../shared/types';
import { emit } from './engine-events';
import { consistLength, locate, occupancy } from './track';
import { atExit, exitGoal } from './portals';
import * as stops from './station-stops';
import { serviceEntry } from './service-portals';
import { homeSignalOf } from './line-blocks';
import { trainLabel } from './train-numbers';
import { announceDeparture, recordArrival, recordDeparture } from './timetable';
import {
  trafficQuiet as quiet,
  trafficWait,
  dispatchTraffic,
  approachSignal,
  archiveTraffic,
  TRAFFIC_TURNAROUND,
} from './traffic';

export const freightLabels = {
  scheduled: 'Nächste Übergabe wartet auf die Strecke',
  requested: 'Übergabezug ist angefordert',
  approaching: 'Übergabezug fährt bis zum Einfahrsignal',
  atSignal: 'Übergabezug wartet am Einfahrsignal',
  arriving: 'Übergabezug fährt ein',
  clearingWest: 'Lok räumt den Westkopf',
  returnEast: 'Lok setzt über Gleis 2 um',
  waiting: 'Wagen zugestellt · wartet auf fertigen Zug',
  collecting: 'Lok holt den Zug ab',
  departing: 'Güterzug fährt nach Lindenau',
  complete: 'Übergabe abgeschlossen',
};
type Freight = NonNullable<GameState['freight']>;
type Front = ReturnType<typeof locate>;
export const OUTBOUND_TRACK_BLOCKED =
  'Übergabegleis noch durch einen anderen Verband belegt. Rangierlok zuerst aus dem Gleis fahren.';
function deliveryStop(s: GameState): number {
  return stops.deliveryStop(s.network).distance;
}
export function transferPortal(s: GameState) {
  return serviceEntry(s.network, 'freight', 'west');
}
function leaveTransfer(s: GameState, c: Consist, mode: 'train' | 'shunt') {
  const goal = exitGoal(s.network, transferPortal(s));
  dispatch(s, c, goal.edgeId, goal.distance, mode);
}
function atLineEnd(s: GameState, p: Front) {
  return atExit(s.network, transferPortal(s), p);
}
function clearLine(s: GameState, c: Consist, who: string) {
  const portal = transferPortal(s);
  if (archiveTraffic(s, c, portal.id)) return true;
  freightWaiting(s, `${who} muss ${portal.name} vollständig räumen.`);
  return false;
}
export function freightWho(s: GameState) {
  const c = s.consists.find((c) => c.id === s.freight!.consistId);
  return trainLabel(c?.train) || 'Übergabezug';
}
export function freightWaiting(s: GameState, message: string) {
  trafficWait(s, s.freight!, freightWho(s), message);
}
export function freightPhase(s: GameState, p: Freight['phase']) {
  s.freight!.phase = p;
  s.freight!.waitReason = '';
  const c = s.consists.find((c) => c.id === s.freight!.consistId);
  emit(
    s,
    c?.train ? `${trainLabel(c.train)}: ${freightLabels[p]}` : freightLabels[p],
    p === 'waiting' || p === 'complete' ? 'success' : 'info',
  );
}
function dispatch(
  s: GameState,
  c: Consist,
  edgeId: string,
  distance: number,
  mode: 'train' | 'shunt',
) {
  dispatchTraffic(s, c, s.freight!, freightWho(s), edgeId, distance, mode);
}
function enterStation(s: GameState, c: Consist) {
  dispatch(s, c, 'g4', deliveryStop(s), 'train');
  if (
    c.target !== null &&
    s.reservations.find((r) => r.consistId === c.id)?.phase === 'active'
  )
    freightPhase(s, 'arriving');
}
function deliverWagons(s: GameState, c: Consist, p: Front) {
  if (p.edgeId !== 'g4' || Math.abs(p.distance - deliveryStop(s)) > 0.1) {
    freightWaiting(s, 'Einfahrt wurde angehalten. Fahrweg prüfen.');
    return;
  }
  quiet(s, { type: 'split', consistId: c.id, after: 1 });
  recordArrival(s, 'freight', c);
  delete c.train;
  freightPhase(s, 'clearingWest');
}
function westClearStop(s: GameState, c: Consist) {
  return stops.clearBeyondSignal(
    s.network,
    stops.WEST_HEAD_SIGNAL,
    consistLength(s, c),
  );
}
function runAroundStop(s: GameState) {
  return stops.runAroundStop(s.network).distance;
}
function atStop(p: Front, edgeId: string, distance: number) {
  return p.edgeId === edgeId && Math.abs(p.distance - distance) < 0.1;
}
function clearWestHead(s: GameState, c: Consist, p: Front) {
  const stop = westClearStop(s, c);
  if (atStop(p, stop.edgeId, stop.distance)) {
    quiet(s, { type: 'reverse', consistId: c.id });
    return freightPhase(s, 'returnEast');
  }
  const blocked =
    stop.beyondLimit &&
    !(stop.limitMarkerId && hasShuntPermit(s, c.id, stop.limitMarkerId));
  if (blocked) return freightWaiting(s, BEYOND_SHUNT_LIMIT);
  dispatch(s, c, stop.edgeId, stop.distance, 'shunt');
}
function runAround(s: GameState, c: Consist, p: Front) {
  const stop = runAroundStop(s);
  if (c.movementMode === 'shunt' && !atStop(p, 'g1', stop))
    dispatch(s, c, 'g1', stop, 'shunt');
  else leaveTransfer(s, c, 'train');
}
function returnEast(s: GameState, c: Consist, p: Front) {
  if (!atLineEnd(s, p)) {
    runAround(s, c, p);
    return;
  }
  if (!clearLine(s, c, 'Lok')) return;
  freightPhase(s, 'waiting');
  c.status = 'Wartet · Lindenau';
}
function outboundTrackBlocked(s: GameState, f: Freight, c: Consist) {
  return occupancy(s).some(
    (o) =>
      o.edgeId === f.outboundEdge &&
      o.consistId !== c.id &&
      o.consistId !== f.outboundConsistId,
  );
}
function coupleOutbound(s: GameState, f: Freight, c: Consist) {
  const error = quiet(s, { type: 'couple', consistId: c.id });
  if (error) {
    freightWaiting(s, error);
    return;
  }
  if (!f.outboundIds!.every((id) => c.vehicleIds.includes(id))) {
    freightWaiting(s, 'Der gemeldete Wagenzug wurde verändert.');
    return;
  }
  quiet(s, { type: 'reverse', consistId: c.id });
  announceDeparture(s, 'freight', c, 'east');
  freightPhase(s, 'departing');
}
function collectTrain(s: GameState, f: Freight, c: Consist, p: Front) {
  if (outboundTrackBlocked(s, f, c)) {
    freightWaiting(s, OUTBOUND_TRACK_BLOCKED);
    return;
  }
  const out = transferPortal(s).position;
  if (p.edgeId === out.edgeId && p.direction === out.direction)
    quiet(s, { type: 'reverse', consistId: c.id });
  if (c.stopReason === 'occupied' && p.edgeId === f.outboundEdge)
    coupleOutbound(s, f, c);
  else dispatch(s, c, f.outboundEdge!, 20, 'shunt');
}
function completeVisit(s: GameState, f: Freight, c: Consist) {
  freightPhase(s, 'complete');
  delete c.train;
  f.history.push({
    visit: f.visit,
    incomingIds: [...f.incomingIds],
    outboundIds: [...f.outboundIds!],
    departedAt: s.time,
  });
  f.availableAt = s.time + TRAFFIC_TURNAROUND;
  c.status = 'Abgefahren · Lindenau';
  for (const order of s.orders.filter(
    (o) => o.phase === 'ready' && f.outboundIds?.includes(o.vehicleId),
  ))
    deliverToNeighbour(s, order);
}
function depart(s: GameState, f: Freight, c: Consist, p: Front) {
  if (!atLineEnd(s, p)) {
    leaveTransfer(s, c, 'train');
    if (c.target !== null) recordDeparture(s, 'freight', c);
    return;
  }
  if (clearLine(s, c, 'Zug')) completeVisit(s, f, c);
}
function startInbound(s: GameState, f: Freight, c: Consist) {
  freightPhase(s, 'atSignal');
  enterStation(s, c);
  if (c.target !== null) return;
  freightPhase(s, 'requested');
  if (
    approachSignal(
      s,
      c,
      f,
      'Übergabezug',
      homeSignalOf(s.network, transferPortal(s)),
    )
  )
    freightPhase(s, 'approaching');
}
export function advanceFreight(s: GameState, f: Freight, c: Consist) {
  const p = locate(s.network, c.path, c.head);
  if (f.phase === 'arriving' && c.signalWait) freightPhase(s, 'atSignal');
  if (f.phase === 'requested') startInbound(s, f, c);
  else if (f.phase === 'approaching') freightPhase(s, 'atSignal');
  else if (f.phase === 'atSignal') enterStation(s, c);
  else if (f.phase === 'arriving') deliverWagons(s, c, p);
  else if (f.phase === 'clearingWest') clearWestHead(s, c, p);
  else if (f.phase === 'returnEast') returnEast(s, c, p);
  else if (f.phase === 'collecting') collectTrain(s, f, c, p);
  else if (f.phase === 'departing') depart(s, f, c, p);
}
