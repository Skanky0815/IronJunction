import { pwArrivalStop } from './freight-pw-arrival';
import {
  followSetBypass,
  pwTurnStop,
  pwHeadSignal,
  rechooseBypass,
} from './freight-pw-route';
import { automaticDispatch } from './dispatcher';
import { stationApproach, stationTrackFree } from './station-arrival';
import type { Consist, GameState } from '../shared/types';
import { FREIGHT_BAGGAGE } from './freight-fleet';
import { trafficQuiet } from './traffic';
import { clearBeyondSignal } from './station-stops';
import { consistLength, locate } from './track';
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
    : pwTurnStop(s.network, f, 'holding');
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
  const stop = clearBeyondSignal(
    s.network,
    pwHeadSignal(s.network, s.freight!, end),
    consistLength(s, c),
  );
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

function chosenBypass(s: GameState, c: Consist) {
  if (automaticDispatch(s)) return rechooseBypass(s, c);
  const set = stationApproach(s, c);
  return !!set && followSetBypass(s, c, set.edgeId);
}

function followSetRoute(s: GameState, c: Consist) {
  if (c.target !== null || !chosenBypass(s, c)) return;
  delete c.journey;
  delete c.plan;
  delete c.signalWait;
}

function bypass(s: GameState, c: Consist, dispatch: FreightDispatch) {
  followSetRoute(s, c);
  const turn = s.freight!.pwTurnTracks!;
  if (
    automaticDispatch(s) &&
    c.target === null &&
    !stationTrackFree(s, c, turn.bypass)
  )
    return freightWaiting(s, 'Kein freies Umfahrgleis zum anderen Pw-Ende.');
  const stop = pwTurnStop(s.network, s.freight!, 'bypass');
  if (at(s, c, stop)) return freightPhase(s, 'pwClearingEast');
  dispatch(s, c, stop.edgeId, stop.distance, 'shunt');
}

function reachablePw(s: GameState, c: Consist) {
  const parked = s.consists.find((other) =>
    other.vehicleIds.includes(FREIGHT_BAGGAGE),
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
    other.vehicleIds.includes(FREIGHT_BAGGAGE),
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
  switch (s.freight!.phase) {
    case 'pwArriving':
      return parkFreightPw(s, c, dispatch);
    case 'pwClearingWest':
      return clearHead(s, c, 'west', 'pwBypass', dispatch);
    case 'pwBypass':
      return bypass(s, c, dispatch);
    case 'pwClearingEast':
      return clearHead(s, c, 'east', 'pwCoupling', dispatch);
    case 'pwCoupling':
      return couplePw(s, c, dispatch);
    case 'pwReturnForPickup':
      return clearHead(s, c, 'east', 'collecting', dispatch);
  }
}
