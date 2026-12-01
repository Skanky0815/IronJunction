import {
  interlockingConfiguration,
  signalControlsMovement,
} from './interlocking-system';
import type { GameState, Leg, Signal } from '../shared/types';
import { stopBoard } from './stop-markers';
import { transitions } from './track';
import { buildPreparedRoute } from './prepared-routes';
// Follow only the currently connected rail; never plan or move a turnout here.
export function detectRoute(s: GameState, signalId: string) {
  const signal = s.network.signals.find((sig) => sig.id === signalId);
  if (!signal || signal.kind === 'distant') return null;
  let leg: Leg = {
    edgeId: signal.position.edgeId,
    direction: signal.position.direction,
  };
  const visited = new Set<string>();
  for (let i = 0; i < Object.keys(s.network.edges).length; i++) {
    const next = transitions(s.network, leg);
    if (next.length !== 1) return null;
    leg = next[0];
    const key = leg.edgeId + leg.direction;
    if (visited.has(key)) return null;
    visited.add(key);
    const destination = routeDestination(s.network, signal, leg);
    if (destination) {
      const { distance } = destination;
      try {
        return buildPreparedRoute(s, signalId, leg.edgeId, distance);
      } catch {
        return null;
      }
    }
  }
  return null;
}
export function detectedRoutes(s: GameState, interlockingId: string) {
  return s.network.signals
    .filter((sig) => sig.interlockingId === interlockingId)
    .flatMap((sig) => {
      const route = detectRoute(s, sig.id);
      return route ? [route] : [];
    });
}

export type RouteOption = {
  id: string;
  signalId: string;
  edgeId: string;
  distance: number;
  path: Leg[];
  endSignalId?: string;
  points: { switchId: string; branch: string }[];
};

// Catalogue the first reachable stopping tracks, independent of the current
// turnout positions. Branch-to-branch movements and reversals remain forbidden.
export function routeCatalog(
  network: GameState['network'],
  interlockingId: string,
): RouteOption[] {
  const options: RouteOption[] = [];
  for (const signal of interlockingConfiguration(network, interlockingId)
    ?.signals ?? []) {
    if (signal.kind === 'distant') continue;
    const visit = (path: Leg[]) => {
      const previous = path[path.length - 1];
      for (const leg of transitions(network, previous, true)) {
        if (path.some((p) => p.edgeId === leg.edgeId)) continue;
        const next = [...path, leg];
        const destination = routeDestination(network, signal, leg);
        if (!destination) {
          visit(next);
          continue;
        }
        if (
          signal.kind === 'semaphore' &&
          ['depot', 'saw', 'mine'].includes(leg.edgeId)
        )
          continue;
        const points = next.slice(0, -1).flatMap((p, i) => {
          const edge = network.edges[p.edgeId],
            nodeId = p.direction === 1 ? edge.to : edge.from;
          const sw = network.switches.find((sw) => sw.nodeId === nodeId);
          return sw
            ? [
                {
                  switchId: sw.id,
                  branch: p.edgeId === sw.stem ? next[i + 1].edgeId : p.edgeId,
                },
              ]
            : [];
        });
        options.push({
          id: `${signal.id}:${next.map((p) => `${p.edgeId}/${p.direction}`).join(',')}`,
          signalId: signal.id,
          edgeId: leg.edgeId,
          distance: destination.distance,
          endSignalId: destination.signalId,
          path: next,
          points,
        });
      }
    };
    visit([
      { edgeId: signal.position.edgeId, direction: signal.position.direction },
    ]);
  }
  const signals = network.signals.map((sig) => sig.id);
  return options.sort(
    (a, b) =>
      signals.indexOf(a.signalId) - signals.indexOf(b.signalId) ||
      a.edgeId.localeCompare(b.edgeId, undefined, { numeric: true }) ||
      a.id.localeCompare(b.id),
  );
}

// Route destination on a stopping track: the stop board (Halttafel) or the
// buffer stop of that track in the direction of travel (#22).
export function routeEndDistance(network: GameState['network'], leg: Leg) {
  const marker = stopBoard(network, leg.edgeId, leg.direction);
  if (marker) return marker.position.distance;
  const length = network.edges[leg.edgeId].geometry.length;
  return leg.direction === 1 ? length - 10 : 10;
}

// A route ends at the limit of its interlocking: 5 m before the first signal
// of another interlocking that governs the same movement mode. Train routes
// stop at main signals and at independent ground signals (e.g. SpI, valid for
// both modes); shunting routes stop at ground signals. Each box authorizes and
// locks only its own part, so clearing N never clears or locks F's yard route
// and Fo never reaches into Ai's points.
function routeDestination(
  network: GameState['network'],
  source: Signal,
  leg: Leg,
) {
  const stops = [
    'g1',
    'g2',
    'g3',
    'g4',
    'lead',
    'approachEast',
    'depot',
    'saw',
    'mine',
  ];
  const trackDistance = stops.includes(leg.edgeId)
    ? routeEndDistance(network, leg)
    : undefined;
  const mode = source.kind === 'semaphore' ? 'train' : 'shunt';
  const boundary = network.signals
    .filter(
      (sig) =>
        sig.id !== source.id &&
        sig.interlockingId !== source.interlockingId &&
        sig.position.edgeId === leg.edgeId &&
        sig.position.direction === leg.direction &&
        signalControlsMovement(network, sig, mode),
    )
    .sort(
      (a, b) => leg.direction * (a.position.distance - b.position.distance),
    )[0];
  const signalDistance = boundary
    ? boundary.position.distance - leg.direction * 5
    : undefined;
  // Shunting routes end at a Rangierhalttafel (Ra 10) of the track.
  const limit =
    mode === 'shunt'
      ? stopBoard(network, leg.edgeId, leg.direction, ['shuntLimit'])
      : undefined;
  const candidates = [
    signalDistance === undefined
      ? null
      : { distance: signalDistance, signalId: boundary!.id },
    limit ? { distance: limit.position.distance, signalId: undefined } : null,
    trackDistance === undefined
      ? null
      : { distance: trackDistance, signalId: undefined },
  ].filter((x): x is { distance: number; signalId: string | undefined } => !!x);
  return (
    candidates.sort((a, b) => leg.direction * (a.distance - b.distance))[0] ??
    null
  );
}
