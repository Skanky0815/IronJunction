import { assignedPlatform } from './regional-platform';
import { enteringDistrictTrain } from './district-duty';
import { THROUGH_SERVICES } from './train-services';
import { platformHalt } from './run-plan';
import type {
  Consist,
  GameState,
  PreparedRoute,
  Signal,
  StopMarker,
} from '../shared/types';
import type { Goal } from './engine-guards';
import { signalAspect } from './signalling-aspects';
import { signalControlsMovement } from './interlocking-system';
import { stopBoard } from './stop-markers';
import { consistLength, locate, routeTo } from './track';
import { SIGNAL_STOP_DISTANCE } from './stop-distance';
import { departureBlocked } from './line-blocks';
import { arrivalMarker, fitsStationTrack } from './station-limits';

function entryMarker(s: GameState, p: PreparedRoute) {
  const last = p.path.at(-1)!;
  const marker = stopBoard(s.network, last.edgeId, last.direction, ['stop']);
  if (
    marker &&
    (marker.position.distance - p.distance) * last.direction <= 1e-6
  )
    return marker;
}

function wrongFreightTrack(s: GameState, c: Consist, marker: StopMarker) {
  if (!enteringDistrictTrain(s, c)) return false;
  const edge = marker.position.edgeId;
  return s.network.stations?.some(
    (station) =>
      station.trackIds.includes(edge) &&
      !station.freightTrackIds.includes(edge),
  );
}

function entryHalt(s: GameState, c: Consist, marker: StopMarker) {
  if (throughTrain(s, c)) return marker;
  return arrivalMarker(s.network, marker, consistLength(s, c));
}

export function tooShortTrack(s: GameState, c: Consist, signalId: string) {
  const p = s.preparedRoutes.find(
    (r) =>
      r.signalId === signalId && !r.usedBy && r.reservation.mode === 'train',
  );
  const marker = p && entryMarker(s, p);
  if (marker && wrongFreightTrack(s, c, marker))
    return 'Für den Dg ein Gütergleis wählen';
  if (!marker || entryHalt(s, c, marker)) return;
  const name = s.network.edges[marker.position.edgeId].name.split(' · ')[0];
  return `${name} ist zu kurz für den Zug`;
}

function reachableEntry(s: GameState, c: Consist, p: PreparedRoute) {
  if (p.usedBy || p.reservation.mode !== 'train') return false;
  const signal = s.network.signals.find((x) => x.id === p.signalId)!;
  const front = locate(s.network, c.path, c.head);
  const { edgeId, distance, direction } = signal.position;
  const route = routeTo(s.network, front, edgeId, distance);
  return (
    route?.legs.at(-1)?.direction === direction &&
    signalAspect(s, signal.id) !== 'halt'
  );
}

function assignedStop(s: GameState, c: Consist) {
  if (s.interlockingMode !== 'manual' || c.movementMode !== 'train') return;
  for (const p of s.preparedRoutes) {
    const marker = entryMarker(s, p);
    if (marker && reachableEntry(s, c, p)) return marker;
  }
}

export function beforeSignal(s: GameState, c: Consist) {
  const at = locate(s.network, c.path, c.target ?? c.head);
  return s.network.signals.find((sig) => {
    const { position } = sig;
    return (
      position.edgeId === at.edgeId &&
      position.direction === at.direction &&
      Math.abs(
        (position.distance - at.distance) * at.direction - SIGNAL_STOP_DISTANCE,
      ) < 0.05 &&
      signalControlsMovement(s.network, sig, c.movementMode)
    );
  });
}

function throughTrain(s: GameState, c: Consist) {
  return THROUGH_SERVICES.some((id) => {
    const t = s[id];
    return (
      t?.consistId === c.id &&
      !platformHalt(s.network, id) &&
      ['passing', 'approaching', 'atSignal'].includes(t.phase)
    );
  });
}

function exitSignal(s: GameState, edgeId: string, direction: 1 | -1) {
  return s.network.signals.find(
    (sig) =>
      sig.position.edgeId === edgeId &&
      sig.position.direction === direction &&
      signalControlsMovement(s.network, sig, 'train'),
  );
}

function fitsBeforeExit(s: GameState, c: Consist, exit: Signal) {
  const { edgeId, direction, distance } = exit.position;
  const head = distance - direction * SIGNAL_STOP_DISTANCE;
  const tail = head - direction * consistLength(s, c);
  const opposite = exitSignal(s, edgeId, direction === 1 ? -1 : 1);
  return (
    fitsStationTrack(s.network, edgeId, head, tail) &&
    (!opposite ||
      (tail - opposite.position.distance) * direction >= SIGNAL_STOP_DISTANCE)
  );
}

export function trainMayEnter(s: GameState, c: Consist, p: PreparedRoute) {
  if (c.movementMode !== 'train') return true;
  if (signalAspect(s, p.signalId) === 'halt') return false;
  if (departureBlocked(s, c.id, p.reservation, p.path)) return false;
  const marker = entryMarker(s, p);
  if (!marker) return true;
  if (wrongFreightTrack(s, c, marker)) return false;
  if (!throughTrain(s, c)) return !!entryHalt(s, c, marker);
  const { edgeId, direction } = marker.position;
  const exit = exitSignal(s, edgeId, direction);
  return !exit || fitsBeforeExit(s, c, exit);
}

export function throughApproach(s: GameState, c: Consist) {
  if (!throughTrain(s, c)) return;
  const at = assignedStop(s, c)?.position;
  const exit = at && exitSignal(s, at.edgeId, at.direction);
  if (!exit || signalAspect(s, exit.id) !== 'halt') return;
  const { edgeId, distance } = exit.position;
  return { edgeId, distance };
}

function stoppingService(s: GameState, c: Consist) {
  const passenger = [
    s.passenger,
    s.counterPassenger,
    ...(s.linked?.reliefs ?? []),
  ].find(
    (p) => p?.consistId === c.id && ['arriving', 'atSignal'].includes(p.phase),
  );
  const stopping = THROUGH_SERVICES.some((id) => {
    const t = s[id];
    return (
      t?.consistId === c.id &&
      platformHalt(s.network, id) &&
      ['arriving', 'atSignal'].includes(t.phase)
    );
  });
  return { passenger, stopping };
}

export function platformAssignment(s: GameState, c: Consist) {
  if (s.interlockingMode !== 'manual' || !s.preparedRoutes.length) return;
  const regional =
    s.region &&
    s.scheduledRuns?.find(
      (r) => r.consistId === c.id && r.phase === 'arriving',
    );
  if (!regional && !c.signalWait) return;
  const { passenger, stopping } = stoppingService(s, c);
  if (!passenger && !stopping && !regional) return;
  const marker = assignedStop(s, c);
  if (!marker?.platform) return;
  const { edgeId, distance, direction } = marker.position;
  if (
    regional &&
    assignedPlatform(s, c, regional, edgeId)?.direction !== direction
  )
    return;
  if (
    !regional &&
    c.journey?.edgeId === edgeId &&
    c.journey.distance === distance
  )
    return;
  return { passenger, regional, goal: { edgeId, distance } };
}
export function acceptAssignment(
  s: GameState,
  c: Consist,
  assignment: ReturnType<typeof platformAssignment>,
) {
  if (c.target === null) return;
  if (assignment) {
    c.journey = assignment.goal;
    if (assignment.regional) assignment.regional.track = assignment.goal.edgeId;
    if (assignment.passenger)
      assignment.passenger.stop = { ...assignment.goal, platform: true };
  }
  const goal = c.journey!;
  if (c.signalWait)
    c.signalWait = {
      signalId: c.signalWait.signalId,
      edgeId: goal.edgeId,
      distance: goal.distance,
    };
  if (s.interlockingMode !== 'manual' || c.stopReason !== 'destination') return;
  markBoundary(s, c, goal, c.target);
}
function markBoundary(s: GameState, c: Consist, goal: Goal, target: number) {
  const end = locate(s.network, c.path, target);
  if (
    end.edgeId === goal.edgeId &&
    Math.abs(end.distance - goal.distance) < 0.05
  )
    return;
  const boundary = beforeSignal(s, c);
  if (!boundary) return;
  c.stopReason = 'signal';
  c.signalWait = {
    signalId: boundary.id,
    edgeId: goal.edgeId,
    distance: goal.distance,
  };
}

function joinsAtBoundary(
  s: GameState,
  current: PreparedRoute,
  next: PreparedRoute,
) {
  const pos = s.network.signals.find(
    (sig) => sig.id === next.signalId,
  )!.position;
  return (
    Math.abs(
      (pos.distance - current.distance) * pos.direction - SIGNAL_STOP_DISTANCE,
    ) < 1e-6
  );
}

function chainedRouteEnd(s: GameState, c: Consist, first: PreparedRoute) {
  const used = new Set([first.id]);
  let p = first;
  for (;;) {
    const marker = entryMarker(s, p);
    if (marker) return (entryHalt(s, c, marker) ?? marker).position;
    const last = p.path.at(-1)!;
    const next = s.preparedRoutes.find(
      (r) =>
        !used.has(r.id) &&
        !r.usedBy &&
        r.reservation.mode === 'train' &&
        r.path[0]?.edgeId === last.edgeId &&
        r.path[0].direction === last.direction &&
        joinsAtBoundary(s, p, r) &&
        trainMayEnter(s, c, r),
    );
    if (!next) return p;
    used.add(next.id);
    p = next;
  }
}
export function entryGoal(s: GameState, c: Consist, signalId: string) {
  const p = s.preparedRoutes.find(
    (r) =>
      r.signalId === signalId && !r.usedBy && r.reservation.mode === 'train',
  );
  if (!p || !trainMayEnter(s, c, p)) return;
  const { edgeId, distance } = chainedRouteEnd(s, c, p);
  return { edgeId, distance };
}
