import {
  freightInboundDirection,
  freightOrigin,
  freightOutboundDirection,
} from './freight-direction';
import { pwArrivalStop } from './freight-pw-arrival';
import { followSetBypass, pwTurnStop } from './freight-pw-route';
import { automaticDispatch } from './dispatcher';
import { stationOf } from './station-arrival';
import type { Consist, GameState } from '../shared/types';
import { freightVanId } from './freight-fleet';
import { trafficQuiet } from './traffic';
import { consistLength, locate, routeTo } from './track';
import { pullOutStop } from './pull-out-goals';
import { shuntRoute } from './interlocking';
import { couplerPoints } from './couplers';
import { passShuntLimit } from './freight-shunt-limit';
import { freightPhase, freightWaiting } from './freight-phases';

type Stop = { edgeId: string; distance: number };
export type FreightDispatch = (
  s: GameState,
  c: Consist,
  edgeId: string,
  distance: number,
  mode: 'shunt' | 'train',
) => void;
export const PW_TURN_PHASES = [
  'pwArriving',
  'pwClearingWest',
  'pwBypass',
  'pwClearingEast',
  'pwCoupling',
  'pwLeaving',
  'pwReturnForPickup',
];
export const PW_DETACHED_PHASES = [
  'pwClearingWest',
  'pwBypass',
  'pwClearingEast',
  'pwCoupling',
];

function at(s: GameState, c: Consist, stop: Stop) {
  const p = locate(s.network, c.path, c.head);
  return p.edgeId === stop.edgeId && Math.abs(p.distance - stop.distance) < 0.1;
}

function detachPw(s: GameState, c: Consist) {
  const modeError = trafficQuiet(s, {
    type: 'movementMode',
    consistId: c.id,
    mode: 'shunt',
  });
  if (modeError) return freightWaiting(s, modeError);
  const error = trafficQuiet(s, { type: 'split', consistId: c.id, after: 1 });
  if (error) return freightWaiting(s, error);
  const f = s.freight!;
  f.pwTurnPurpose ??= 'waiting';
  delete f.pwArrivalStop;
  f.consistId = s.consists.find((other) =>
    other.vehicleIds.includes(f.locomotiveId),
  )!.id;
  freightPhase(s, 'pwClearingWest');
}

export function parkFreightPw(
  s: GameState,
  c: Consist,
  dispatch: FreightDispatch,
) {
  const f = s.freight!;
  const arriving = f.phase === 'pwArriving';
  const stop = arriving
    ? pwArrivalStop(s, c)
    : pwTurnStop(
        s.network,
        f,
        'holding',
        freightOutboundDirection(s.network, freightOrigin(s)),
      );
  if (!stop) return;
  if (at(s, c, stop)) return detachPw(s, c);
  dispatch(s, c, stop.edgeId, stop.distance, arriving ? 'train' : 'shunt');
  if (arriving && c.target !== null) f.pwArrivalStop = stop;
}

function clearHead(
  s: GameState,
  c: Consist,
  end: 'west' | 'east',
  next: 'pwBypass' | 'pwCoupling' | 'collecting',
  dispatch: FreightDispatch,
) {
  const stop = pullOutStop(s.network, end, consistLength(s, c));
  if (at(s, c, stop)) {
    const error = trafficQuiet(s, { type: 'reverse', consistId: c.id });
    if (error) return freightWaiting(s, error);
    if (next === 'collecting') delete s.freight!.pwTurnPurpose;
    return freightPhase(s, next);
  }
  const blocked = passShuntLimit(s, c, stop);
  if (blocked) return freightWaiting(s, blocked);
  dispatch(s, c, stop.edgeId, stop.distance, 'shunt');
}

function stationTracks(s: GameState) {
  return stationOf(s.network, s.freight!.stationId).trackIds;
}

function pastStation(s: GameState, c: Consist, stop: Stop) {
  if (at(s, c, stop)) return true;
  const front = locate(s.network, c.path, c.head);
  const route = routeTo(s.network, front, stop.edgeId, stop.distance, true);
  const tracks = stationTracks(s);
  return (
    !!route &&
    !route.legs.some((leg) => tracks.includes(leg.edgeId)) &&
    !tracks.includes(front.edgeId)
  );
}

export function recordBypass(s: GameState, c: Consist) {
  const front = locate(s.network, c.path, c.head);
  const holding = s.freight!.pwTurnTracks!.holding;
  const track = c.path
    .slice(front.index)
    .find(
      (leg) => leg.edgeId !== holding && stationTracks(s).includes(leg.edgeId),
    );
  if (track) followSetBypass(s, c, track.edgeId);
}

function noWay(s: GameState, c: Consist, stop: Stop) {
  return automaticDispatch(s) && c.target === null && !shuntRoute(s, c, stop);
}

function bypass(s: GameState, c: Consist, dispatch: FreightDispatch) {
  const stop = pullOutStop(
    s.network,
    freightOutboundDirection(s.network, freightOrigin(s)),
    consistLength(s, c),
  );
  if (pastStation(s, c, stop)) return freightPhase(s, 'pwClearingEast');
  if (noWay(s, c, stop))
    return freightWaiting(s, 'Kein freier Weg zum anderen Pw-Ende.');
  const blocked = passShuntLimit(s, c, stop);
  if (blocked) return freightWaiting(s, blocked);
  dispatch(s, c, stop.edgeId, stop.distance, 'shunt');
  recordBypass(s, c);
}

function reachablePw(s: GameState, c: Consist) {
  const parked = s.consists.find((other) =>
    other.vehicleIds.includes(freightVanId(s)),
  );
  return (
    parked &&
    couplerPoints(s).some(
      (coupling) =>
        coupling.consistIds.includes(c.id) &&
        coupling.consistIds.includes(parked.id),
    )
  );
}

function couplePw(s: GameState, c: Consist, dispatch: FreightDispatch) {
  const p = locate(s.network, c.path, c.head);
  const pw = s.consists.find((other) =>
    other.vehicleIds.includes(freightVanId(s)),
  )!;
  const stop = locate(s.network, pw.path, pw.head - consistLength(s, pw) / 2);
  if (c.stopReason !== 'occupied' || p.edgeId !== stop.edgeId)
    return dispatch(s, c, stop.edgeId, stop.distance, 'shunt');
  if (!reachablePw(s, c))
    return freightWaiting(
      s,
      'Der abgestellte Pw ist nicht erreichbar. Das Abstellgleis des Pw freihalten.',
    );
  const error = trafficQuiet(s, { type: 'couple', consistId: c.id });
  if (error) return freightWaiting(s, error);
  const reversed = trafficQuiet(s, { type: 'reverse', consistId: c.id });
  if (reversed) return freightWaiting(s, reversed);
  freightPhase(
    s,
    s.freight!.pwTurnPurpose === 'collecting'
      ? 'pwReturnForPickup'
      : 'pwLeaving',
  );
}

export function turnFreightPw(
  s: GameState,
  c: Consist,
  dispatch: FreightDispatch,
) {
  const inbound = freightInboundDirection(s.network, freightOrigin(s));
  const outbound = freightOutboundDirection(s.network, freightOrigin(s));
  switch (s.freight!.phase) {
    case 'pwArriving':
      return parkFreightPw(s, c, dispatch);
    case 'pwClearingWest':
      return clearHead(s, c, inbound, 'pwBypass', dispatch);
    case 'pwBypass':
      return bypass(s, c, dispatch);
    case 'pwClearingEast':
      return clearHead(s, c, outbound, 'pwCoupling', dispatch);
    case 'pwCoupling':
      return couplePw(s, c, dispatch);
    case 'pwReturnForPickup':
      return clearHead(s, c, outbound, 'collecting', dispatch);
  }
}
