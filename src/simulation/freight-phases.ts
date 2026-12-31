import {
  freightInboundDirection,
  freightOrigin,
  freightOutboundDirection,
  freightOriginName,
} from './freight-direction';
import { freightBrakeReason, freightBrakeRule } from './freight-brakes';
import { stationArrival, stationOf, stationApproach } from './station-arrival';
import { preparePwTurn } from './freight-pw-route';
import { pullOutStop } from './pull-out-goals';
import { parkFreightPw, turnFreightPw, PW_TURN_PHASES } from './freight-pw';
import { freightBaggage } from './freight-fleet';
import { hasFreightCollection } from './freight-ready';
import { needsReversal, reversedCopy } from './journey-reversal';
import { handOverLoads, setDown } from './wagon-handover';
import { passShuntLimit } from './freight-shunt-limit';
import type { Consist, GameState } from '../shared/types';
import { emit } from './engine-events';
import { COUPLER_GAP, consistLength, locate, occupancy } from './track';
import { atExit, exitGoal } from './portals';
import { requireNeighbourPortal } from './neighbour-connection';
import { homeSignalOf } from './line-blocks';
import { reportSignalHalt } from './signal-report';
import { tooShortTrack } from './manual-entry';
import { trainLabel } from './train-numbers';
import { announceDeparture, recordArrival, recordDeparture } from './timetable';
import {
  trafficQuiet as quiet,
  trafficWait,
  dispatchTraffic,
  approachSignal,
  archiveTraffic,
} from './traffic';

export const freightLabels = {
  scheduled: 'Nächste Übergabe wartet auf die Strecke',
  requested: 'Übergabezug ist angefordert',
  approaching: 'Übergabezug fährt bis zum Einfahrsignal',
  atSignal: 'Übergabezug wartet am Einfahrsignal',
  arriving: 'Übergabezug fährt ein',
  clearingWest: 'Lok räumt den Bahnhofskopf',
  returnEast: 'Lok stellt den Pw zum Umfahren ab',
  pwArriving: 'Übergabelok mit Pw fährt zum Umsetzen ein',
  pwClearingWest: 'Lok räumt den Bahnhofskopf zum Umfahren des Pw',
  pwBypass: 'Lok fährt auf freiem Weg zum anderen Pw-Ende',
  pwClearingEast: 'Lok räumt den gegenüberliegenden Bahnhofskopf',
  pwCoupling: 'Lok kuppelt am anderen Ende des Pw an',
  pwLeaving: 'Lok zieht den Pw nach',
  pwReturnForPickup: 'Lok bringt den Pw an das Ende zum Wagenzug',
  waiting: 'Wagen zugestellt · wartet auf fertigen Zug',
  collecting: 'Lok holt den Zug ab',
  departing: 'Güterzug fährt nach',
  complete: 'Übergabe abgeschlossen',
};
type Freight = NonNullable<GameState['freight']>;
type Front = ReturnType<typeof locate>;
export const OUTBOUND_TRACK_BLOCKED =
  'Übergabegleis noch durch einen anderen Verband belegt. Rangierlok zuerst aus dem Gleis fahren.';
export function transferPortal(s: GameState, origin = freightOrigin(s)) {
  return requireNeighbourPortal(s.network, origin, 'inbound');
}
export function transferExit(s: GameState) {
  return requireNeighbourPortal(s.network, freightOrigin(s), 'outbound');
}
function leaveTransfer(s: GameState, c: Consist, mode: 'train' | 'shunt') {
  const goal = exitGoal(s.network, transferExit(s));
  dispatch(s, c, goal.edgeId, goal.distance, mode);
}
function atLineEnd(s: GameState, p: Front) {
  return atExit(s.network, transferExit(s), p);
}
function clearLine(s: GameState, c: Consist, who: string) {
  const portal = transferExit(s);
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
  const label =
    p === 'pwLeaving' || p === 'departing'
      ? freightLabels[p] + ' ' + freightOriginName(s, freightOrigin(s))
      : freightLabels[p];
  s.freight!.phase = p;
  s.freight!.waitReason = '';
  const c = s.consists.find((c) => c.id === s.freight!.consistId);
  emit(
    s,
    c?.train ? `${trainLabel(c.train)}: ${label}` : label,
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
  const goal = { edgeId, distance };
  const reverse = needsReversal(s, c, goal);
  const proposed = reverse ? reversedCopy(s, c) : c;
  const brakeReason =
    mode === 'train' &&
    freightBrakeReason(
      proposed.vehicleIds.map((id) => s.vehicles[id]),
      freightBrakeRule(s),
    );
  if (brakeReason) return freightWaiting(s, brakeReason);
  if (mode === 'train' && proposed.vehicleIds[0] !== s.freight!.locomotiveId)
    return freightWaiting(
      s,
      'Zugfahrt nur mit der Übergabelok an der Spitze. Pw zunächst als Rangierfahrt umsetzen.',
    );
  if (reverse) {
    const error = quiet(s, { type: 'reverse', consistId: c.id });
    if (error) return freightWaiting(s, error);
  }
  dispatchTraffic(s, c, s.freight!, freightWho(s), edgeId, distance, mode);
}
function updateArrivalGoal(c: Consist, edgeId: string, distance: number) {
  if (
    c.target === null &&
    c.journey &&
    (c.journey.edgeId !== edgeId || c.journey.distance !== distance)
  ) {
    delete c.journey;
    delete c.plan;
  }
}
function awaitStationTrack(s: GameState, c: Consist) {
  if (s.interlockingMode !== 'manual')
    return freightWaiting(s, 'Kein freies geeignetes Bahnhofsgleis.');
  const home = homeSignalOf(s.network, transferPortal(s));
  const short = tooShortTrack(s, c, home);
  freightWaiting(
    s,
    short ? `${short}.` : 'Einfahrfahrstraße in den Bahnhof vorbereiten.',
  );
  reportSignalHalt(s, c, home, 'ein Übergabegleis');
}
function enterStation(s: GameState, c: Consist) {
  const f = s.freight!;
  const marker = stationArrival(s, c, stationOf(s.network, f.stationId));
  if (!marker && s.interlockingMode === 'manual') {
    const approach = stationApproach(s, c);
    if (approach)
      return dispatch(s, c, approach.edgeId, approach.distance, 'train');
  }
  if (!marker) return awaitStationTrack(s, c);
  const { edgeId, distance } = marker.position;
  updateArrivalGoal(c, edgeId, distance);
  f.stop = { edgeId, distance };
  dispatch(s, c, edgeId, distance, 'train');
  if (
    c.target !== null &&
    s.reservations.find((r) => r.consistId === c.id)?.phase === 'active'
  ) {
    freightPhase(s, 'arriving');
  }
}
function deliverWagons(s: GameState, c: Consist, p: Front) {
  if (
    !s.freight!.stop ||
    p.edgeId !== s.freight!.stop!.edgeId ||
    Math.abs(p.distance - s.freight!.stop!.distance) > 0.1
  ) {
    freightWaiting(s, 'Einfahrt wurde angehalten. Fahrweg prüfen.');
    return;
  }
  if (s.freight!.incomingIds.length) {
    const error = setDown(s, c, s.freight!.incomingIds);
    if (error) return freightWaiting(s, error);
  }
  recordArrival(s, 'freight', c);
  delete c.train;
  freightPhase(s, 'clearingWest');
}
function westClearStop(s: GameState, c: Consist) {
  return pullOutStop(
    s.network,
    freightInboundDirection(s.network, freightOrigin(s)),
    consistLength(s, c),
  );
}
function atStop(p: Front, edgeId: string, distance: number) {
  return p.edgeId === edgeId && Math.abs(p.distance - distance) < 0.1;
}
function clearWestHead(s: GameState, c: Consist, p: Front) {
  if (!preparePwTurn(s, c))
    return freightWaiting(
      s,
      'Kein freies Bahnhofsgleis zum Abstellen des Pw mit Umfahrmöglichkeit.',
    );
  const stop = westClearStop(s, c);
  if (atStop(p, stop.edgeId, stop.distance)) {
    quiet(s, { type: 'reverse', consistId: c.id });
    return freightPhase(s, 'returnEast');
  }
  const blocked = passShuntLimit(s, c, stop);
  if (blocked) return freightWaiting(s, blocked);
  dispatch(s, c, stop.edgeId, stop.distance, 'shunt');
}
function returnEast(s: GameState, c: Consist) {
  parkFreightPw(s, c, dispatch);
}
function leaveWithPw(s: GameState, c: Consist, p: Front) {
  if (!atLineEnd(s, p)) return leaveTransfer(s, c, 'train');
  if (!clearLine(s, c, 'Lok mit Pw')) return;
  delete s.freight!.pwTurnPurpose;
  delete s.freight!.pwTurnTracks;
  const serviceLength =
    s.vehicles[s.freight!.locomotiveId].length +
    freightBaggage(s).length +
    COUPLER_GAP;
  if (s.freight!.deliveryOnly) return completeVisit(s, s.freight!, c);
  if (
    !s.freight!.wagons.length &&
    s.freight!.incomingIds.length &&
    !hasFreightCollection(s, serviceLength)
  )
    return completeVisit(s, s.freight!, c);
  freightPhase(s, 'waiting');
  c.status = `Wartet mit Pw · ${freightOriginName(s, freightOrigin(s))}`;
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
  announceDeparture(
    s,
    'freight',
    c,
    freightOutboundDirection(s.network, freightOrigin(s)),
  );
  freightPhase(s, 'departing');
}
function collectTrain(s: GameState, f: Freight, c: Consist, p: Front) {
  if (outboundTrackBlocked(s, f, c)) {
    freightWaiting(s, OUTBOUND_TRACK_BLOCKED);
    return;
  }
  const out = transferExit(s).position;
  if (p.edgeId === out.edgeId && p.direction === out.direction)
    quiet(s, { type: 'reverse', consistId: c.id });
  if (c.stopReason === 'occupied' && p.edgeId === f.outboundEdge)
    coupleOutbound(s, f, c);
  else {
    const outbound = s.consists.find(
      (other) => other.id === f.outboundConsistId,
    )!;
    const target = locate(
      s.network,
      outbound.path,
      outbound.head - consistLength(s, outbound) / 2,
    );
    dispatch(s, c, target.edgeId, target.distance, 'shunt');
  }
}
export function completeVisit(s: GameState, f: Freight, c: Consist) {
  delete f.pwTurnTracks;
  const orders = s.orders.filter(
    (o) => o.phase === 'ready' && f.outboundIds?.includes(o.vehicleId),
  );
  const wait = handOverLoads(s, freightOrigin(s), orders);
  if (wait && f.outboundIds?.length) {
    f.phase = 'departing';
    return freightWaiting(s, wait);
  }
  freightPhase(s, 'complete');
  delete c.train;
  f.history.push({
    visit: f.visit,
    wagons: structuredClone(f.wagons),
    incomingIds: [...f.incomingIds],
    outboundIds: [...(f.outboundIds ?? [])],
    ...(f.stockIds?.length ? { stockIds: [...f.stockIds] } : {}),
    departedAt: s.time,
  });
  f.availableAt = s.time;
  c.status = `Abgefahren · ${freightOriginName(s, freightOrigin(s))}`;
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
  if (f.phase === 'pwLeaving') return leaveWithPw(s, c, p);
  if (PW_TURN_PHASES.includes(f.phase)) return turnFreightPw(s, c, dispatch);
  if (f.phase === 'arriving' && c.signalWait) freightPhase(s, 'atSignal');
  if (f.phase === 'requested') startInbound(s, f, c);
  else if (f.phase === 'approaching') freightPhase(s, 'atSignal');
  else if (f.phase === 'atSignal') enterStation(s, c);
  else if (f.phase === 'arriving') deliverWagons(s, c, p);
  else if (f.phase === 'clearingWest') clearWestHead(s, c, p);
  else if (f.phase === 'returnEast') returnEast(s, c);
  else if (f.phase === 'collecting') collectTrain(s, f, c, p);
  else if (f.phase === 'departing') depart(s, f, c, p);
}
