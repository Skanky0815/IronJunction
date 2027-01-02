import type { Consist, GameState } from '../shared/types';
import { consistLabel } from './labels';
import { locate, occupancy } from './track';

export type JourneyTargetKind = 'journey' | 'route' | 'plan' | 'coupling';
export type JourneyTarget = {
  kind: JourneyTargetKind;
  edgeId: string;
  distance: number;
  track: string;
  marker: string | null;
  coupling: string | null;
  waitingSignal: string | null;
};
type Goal = { edgeId: string; distance: number };

const MARKER_RADIUS = 3;
const COUPLING_RADIUS = 3;

function runningGoal(s: GameState, c: Consist): Goal | null {
  if (c.target === null) return null;
  const end = locate(s.network, c.path, c.target);
  return { edgeId: end.edgeId, distance: end.distance };
}
function baseGoal(
  s: GameState,
  c: Consist,
): { kind: JourneyTargetKind; goal: Goal } | null {
  if (c.uncoupling?.nextGoal)
    return { kind: 'plan', goal: c.uncoupling.nextGoal };
  if (c.reverseGoal) return { kind: 'journey', goal: c.reverseGoal };
  if (c.journey) return { kind: 'journey', goal: c.journey.final ?? c.journey };
  if (c.signalWait) return { kind: 'route', goal: c.signalWait };
  const running = runningGoal(s, c);
  if (running) return { kind: 'route', goal: running };
  return c.plan ? { kind: 'plan', goal: c.plan } : null;
}
function couplingPartner(s: GameState, c: Consist, stop: Goal) {
  if (c.target === null || c.stopReason !== 'occupied') return null;
  const near = occupancy(s).find(
    (o) =>
      o.consistId !== c.id &&
      o.edgeId === stop.edgeId &&
      stop.distance >= o.low - COUPLING_RADIUS &&
      stop.distance <= o.high + COUPLING_RADIUS,
  );
  return near ? consistLabel(s, near.consistId) : null;
}
function markerAt(s: GameState, goal: Goal) {
  const markers = (s.network.stopMarkers ?? []).filter(
    (m) =>
      m.position.edgeId === goal.edgeId &&
      Math.abs(m.position.distance - goal.distance) <= MARKER_RADIUS,
  );
  return markers[0]?.name ?? null;
}
function describe(
  s: GameState,
  kind: JourneyTargetKind,
  goal: Goal,
  coupling: string | null,
  waitingSignal: string | null,
): JourneyTarget {
  return {
    kind,
    edgeId: goal.edgeId,
    distance: goal.distance,
    track: s.network.edges[goal.edgeId].name,
    marker: markerAt(s, goal),
    coupling,
    waitingSignal,
  };
}
export function journeyTarget(s: GameState, c: Consist): JourneyTarget | null {
  if (c.offstage) return null;
  const base = baseGoal(s, c);
  if (!base) return null;
  const waiting =
    c.stopReason === 'signal' && c.signalWait ? c.signalWait.signalId : null;
  const stop = runningGoal(s, c);
  const coupling = stop ? couplingPartner(s, c, stop) : null;
  if (stop && coupling) return describe(s, 'coupling', stop, coupling, null);
  return describe(s, base.kind, base.goal, null, waiting);
}
export function journeyTargetTitle(t: JourneyTarget | null) {
  if (!t) return 'Kein Fahrtziel';
  if (t.coupling) return `Kuppelziel: ${t.coupling}`;
  return t.kind === 'plan'
    ? `Vorgemerktes Ziel: ${t.track}`
    : `Fahrtziel: ${t.track}`;
}
export function journeyTargetDetail(t: JourneyTarget) {
  const place = t.marker ?? `${t.distance.toFixed(0)} m`;
  return t.coupling ? `${t.track} · ${place}` : place;
}
export function journeyTargetForSelection(
  s: GameState,
  vehicleId: string | null,
) {
  if (!vehicleId) return null;
  const c = s.consists.find((c) => c.vehicleIds.includes(vehicleId));
  return c ? journeyTarget(s, c) : null;
}
