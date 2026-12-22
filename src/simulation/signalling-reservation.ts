import { signalControlsMovement } from './interlocking-system';
import type {
  Consist,
  GameState,
  Leg,
  MovementMode,
  RouteReservation,
  Switch,
  TrackEdge,
} from '../shared/types';
import { consistLength } from './track';
import { flankNeeds } from './flank-protection';

export const SWITCH_CLEARANCE = 5;

type LegSpan = {
  leg: Leg;
  index: number;
  edge: TrackEdge;
  length: number;
  coordinate: number;
};

function emptyReservation(
  c: Consist,
  start: number,
  headAtStart: number,
  end: number,
): RouteReservation {
  return {
    released: false,
    mode: c.movementMode,
    id: `F-${c.id}`,
    phase: c.target === null ? 'held' : 'active',
    consistId: c.id,
    start,
    headAtStart,
    end,
    sections: [],
    switches: [],
    crossings: [],
    signals: [],
    flankSwitches: [],
    flankSignals: [],
  };
}

function outsideWindow(r: RouteReservation, entry: number, exit: number) {
  return exit < r.start - 1e-7 || entry > r.end + 1e-7;
}

function addSection(r: RouteReservation, span: LegSpan) {
  const { leg, length, coordinate } = span;
  const low = Math.max(0, r.start - coordinate),
    high = Math.min(length, r.end - coordinate);
  if (high > low + 1e-9)
    r.sections.push({
      edgeId: leg.edgeId,
      legIndex: span.index,
      low: leg.direction === 1 ? low : length - high,
      high: leg.direction === 1 ? high : length - low,
      releaseAt: coordinate + high,
    });
}

function lockSwitch(
  s: GameState,
  r: RouteReservation,
  sw: Switch,
  edgeId: string,
  outgoing: boolean,
  at: number,
) {
  const extent =
    s.network.turnouts.find((t) => t.switchId === sw.id)?.clearance[edgeId] ??
    SWITCH_CLEARANCE;
  const entry = outgoing ? at : at - extent,
    exit = outgoing ? at + extent : at;
  if (outsideWindow(r, entry, exit)) return;
  const existing = r.switches.find((l) => l.switchId === sw.id);
  if (existing) existing.releaseAt = Math.max(existing.releaseAt, exit);
  else r.switches.push({ switchId: sw.id, branch: sw.active, releaseAt: exit });
}

function addSwitchLocks(s: GameState, r: RouteReservation, span: LegSpan) {
  const { leg, edge, coordinate, length } = span;
  for (const [nodeId, at] of [
    [leg.direction === 1 ? edge.from : edge.to, coordinate],
    [leg.direction === 1 ? edge.to : edge.from, coordinate + length],
  ] as const) {
    const sw = s.network.switches.find((x) => x.nodeId === nodeId);
    if (sw) lockSwitch(s, r, sw, leg.edgeId, at === coordinate, at);
  }
}

function addCrossingLocks(s: GameState, r: RouteReservation, span: LegSpan) {
  const { leg, length, coordinate } = span;
  for (const crossing of s.network.crossings) {
    const m = crossing.members.find((m) => m.edgeId === leg.edgeId);
    if (!m) continue;
    const entry = coordinate + (leg.direction === 1 ? m.low : length - m.high),
      exit = coordinate + (leg.direction === 1 ? m.high : length - m.low);
    if (outsideWindow(r, entry, exit)) continue;
    const existing = r.crossings.find((l) => l.crossingId === crossing.id);
    if (existing) existing.releaseAt = Math.max(existing.releaseAt, exit);
    else r.crossings.push({ crossingId: crossing.id, releaseAt: exit });
  }
}

function addSignalAuthorizations(
  s: GameState,
  r: RouteReservation,
  span: LegSpan,
  mode: MovementMode,
) {
  const { leg, length, coordinate } = span;
  for (const signal of s.network.signals) {
    if (!signalControlsMovement(s.network, signal, mode)) continue;
    const { edgeId, direction, distance } = signal.position;
    if (edgeId !== leg.edgeId || direction !== leg.direction) continue;
    const at =
      coordinate + (leg.direction === 1 ? distance : length - distance);
    if (at < r.headAtStart - 1e-7 || at > r.end + 1e-7) continue;
    r.signals.push({ signalId: signal.id, passAt: at, releaseAt: at + 1 });
  }
}

export function makeReservation(
  s: GameState,
  c: Consist,
  start = c.head - consistLength(s, c),
  headAtStart = c.head,
): RouteReservation {
  const r = emptyReservation(c, start, headAtStart, c.target ?? c.head);
  let coordinate = 0;
  c.path.forEach((leg, index) => {
    const edge = s.network.edges[leg.edgeId];
    const span = { leg, index, edge, length: edge.geometry.length, coordinate };
    addSection(r, span);
    addSwitchLocks(s, r, span);
    addCrossingLocks(s, r, span);
    if (!c.cab || c.cab.request?.phase === 'granted')
      addSignalAuthorizations(s, r, span, c.movementMode);
    coordinate += span.length;
  });
  if (!c.cab || c.cab.request?.phase === 'granted')
    addFlankProtection(s, r, c.path);
  return r;
}

function addFlankProtection(s: GameState, r: RouteReservation, path: Leg[]) {
  for (const need of flankNeeds(s.network, path)) {
    const lock = r.switches.find((l) => l.switchId === need.protects);
    if (!lock) continue;
    for (const { switchId, branch } of need.switches) {
      const known = r.flankSwitches.find((f) => f.switchId === switchId);
      if (known) known.releaseAt = Math.max(known.releaseAt, lock.releaseAt);
      else
        r.flankSwitches.push({ switchId, branch, releaseAt: lock.releaseAt });
    }
    for (const signalId of need.signals) {
      if (r.signals.some((a) => a.signalId === signalId)) continue;
      const known = r.flankSignals.find((f) => f.signalId === signalId);
      if (known) known.releaseAt = Math.max(known.releaseAt, lock.releaseAt);
      else r.flankSignals.push({ signalId, releaseAt: lock.releaseAt });
    }
  }
}
