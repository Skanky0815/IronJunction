import {
  handLimit,
  interlockingPlan,
  shuntingTrack,
} from '../shared/level-interlocking';
import { legTravel } from './portals';
import { routeEndDistance } from './industry-stop';
export { routeEndDistance } from './industry-stop';
import { SIGNAL_STOP_DISTANCE } from './stop-distance';
import {
  interlockingConfiguration,
  signalControlsMovement,
} from './interlocking-system';
import type { GameState, Leg, MovementMode, Signal } from '../shared/types';
import { intoBranch, stopBoard } from './stop-markers';
import { transitions } from './track';
import { buildPreparedRoute } from './prepared-routes';
import { signalPoint } from './interlocking-order';
import { mergeStationRoutes } from './route-merge';
export function detectRoute(s: GameState, signalId: string) {
  const signal = s.network.signals.find((sig) => sig.id === signalId);
  if (!signal || signal.kind === 'distant') return null;
  let leg: Leg = {
    edgeId: signal.position.edgeId,
    direction: signal.position.direction,
  };
  const path = [leg];
  for (let i = 0; i < Object.keys(s.network.edges).length; i++) {
    const next = transitions(s.network, leg);
    if (next.length !== 1) return null;
    leg = next[0];
    if (!allowedLeg(s.network, signal, path, leg)) return null;
    path.push(leg);
    const destination = routeDestination(s.network, signal, leg);
    if (destination) {
      if (!allowedEnd(s.network, signal, path)) return null;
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
    .filter((sig) => sig.interlockingId === interlockingId && !sig.blockPost)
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
  partnerSignalId?: string;
  shuntRoute?: RouteOption;
  shuntOnly?: boolean;
  points: { switchId: string; branch: string }[];
};

function routeEndTrack(network: GameState['network'], leg: Leg) {
  const { edgeId } = leg;
  return (
    network.stations?.some((station) => station.trackIds.includes(edgeId)) ||
    handLimit(network, leg) ||
    interlockingPlan(network).ends?.includes(edgeId) ||
    network.portals.some((p) => p.position.edgeId === edgeId)
  );
}

type Destination = {
  distance: number;
  signalId: string | undefined;
  shuntOnly?: boolean;
};

function switchPoints(network: GameState['network'], path: Leg[]) {
  return path.slice(0, -1).flatMap((p, i) => {
    const edge = network.edges[p.edgeId],
      nodeId = p.direction === 1 ? edge.to : edge.from;
    const sw = network.switches.find((sw) => sw.nodeId === nodeId);
    return sw
      ? [
          {
            switchId: sw.id,
            branch: p.edgeId === sw.stem ? path[i + 1].edgeId : p.edgeId,
          },
        ]
      : [];
  });
}

function routeOption(
  network: GameState['network'],
  signal: Signal,
  path: Leg[],
  destination: Destination,
): RouteOption {
  const leg = path[path.length - 1];
  return {
    id: `${signal.id}:${path.map((p) => `${p.edgeId}/${p.direction}`).join(',')}`,
    signalId: signal.id,
    edgeId: leg.edgeId,
    distance: destination.distance,
    endSignalId: destination.signalId,
    ...(destination.shuntOnly ? { shuntOnly: true } : {}),
    path,
    points: switchPoints(network, path),
  };
}

function allowedLeg(
  n: GameState['network'],
  signal: Signal,
  path: Leg[],
  leg: Leg,
) {
  if (path.some((p) => p.edgeId === leg.edgeId)) return false;
  return (
    signal.kind !== 'semaphore' ||
    (!wrongWay(n, leg) && !shuntingTrack(n, leg.edgeId))
  );
}

function allowedEnd(n: GameState['network'], signal: Signal, path: Leg[]) {
  const leg = path.at(-1)!;
  return (
    !crossesStartLimit(n, signal, path) &&
    !againstRunning(n, leg) &&
    !crossesToOtherLine(n, signal, leg)
  );
}

function collectOptions(
  network: GameState['network'],
  signal: Signal,
  path: Leg[],
  options: RouteOption[],
) {
  const previous = path[path.length - 1];
  for (const leg of transitions(network, previous, 'all')) {
    if (!allowedLeg(network, signal, path, leg)) continue;
    const next = [...path, leg];
    const destination = routeDestination(network, signal, leg);
    if (!destination) {
      collectOptions(network, signal, next, options);
      continue;
    }
    if (!allowedEnd(network, signal, next)) continue;
    options.push(routeOption(network, signal, next, destination));
  }
}

function lineOf(network: GameState['network'], edgeId: string) {
  return network.lines.find((l) => l.edges.includes(edgeId));
}

function crossesToOtherLine(
  network: GameState['network'],
  signal: Signal,
  leg: Leg,
) {
  const from = lineOf(network, signal.position.edgeId),
    to = lineOf(network, leg.edgeId);
  return !!from && !!to && from !== to;
}

function wrongWay(network: GameState['network'], leg: Leg) {
  const fixed = network.edges[leg.edgeId].trainDirection;
  return !!fixed && fixed !== leg.direction;
}

function againstRunning(network: GameState['network'], leg: Leg) {
  const line = lineOf(network, leg.edgeId);
  if (!line?.running) return false;
  return legTravel(network, leg) !== line.running;
}

function crossesStartLimit(
  network: GameState['network'],
  signal: Signal,
  path: Leg[],
) {
  if (
    signal.kind !== 'ground' ||
    signalControlsMovement(network, signal, 'train')
  )
    return false;
  const { edgeId, direction, distance } = signal.position;
  const limit = stopBoard(network, edgeId, direction, ['shuntLimit']);
  return (
    !!limit &&
    (limit.position.distance - distance) * direction > 0 &&
    !intoBranch(limit, path.slice(1))
  );
}

function signalRoutes(network: GameState['network'], signal: Signal) {
  const options: RouteOption[] = [];
  const { edgeId, direction } = signal.position;
  collectOptions(network, signal, [{ edgeId, direction }], options);
  return options;
}

export function signalPath(
  network: GameState['network'],
  signalId: string,
  edgeId: string,
  distance: number,
) {
  const signal = network.signals.find((sig) => sig.id === signalId);
  if (!signal || signal.kind === 'distant' || signal.blockPost) return;
  const matches = shortest(network, signalRoutes(network, signal)).filter(
    (r) => r.edgeId === edgeId && Math.abs(r.distance - distance) < 1e-6,
  );
  if (matches.length === 1) return matches[0].path;
}

export function routeCatalog(
  network: GameState['network'],
  interlockingId: string,
): RouteOption[] {
  const options: RouteOption[] = [];
  for (const signal of interlockingConfiguration(network, interlockingId)
    ?.signals ?? []) {
    if (signal.kind === 'distant' || signal.blockPost) continue;
    options.push(...signalRoutes(network, signal));
  }
  return sortRoutes(
    network,
    mergeStationRoutes(network, shortest(network, options)),
  );
}

function travel(network: GameState['network'], o: RouteOption) {
  return o.path
    .slice(1, -1)
    .reduce((sum, leg) => sum + network.edges[leg.edgeId].geometry.length, 0);
}

function shortest(network: GameState['network'], options: RouteOption[]) {
  const best = new Map<string, RouteOption>();
  for (const o of options) {
    const key = `${o.signalId}:${o.edgeId}:${o.path.at(-1)!.direction}`;
    const known = best.get(key);
    if (!known || travel(network, o) < travel(network, known)) best.set(key, o);
  }
  return options.filter(
    (o) =>
      best.get(`${o.signalId}:${o.edgeId}:${o.path.at(-1)!.direction}`) === o,
  );
}

function sortRoutes(network: GameState['network'], options: RouteOption[]) {
  const x = (id: string) =>
    signalPoint(
      network,
      network.signals.find((sig) => sig.id === id)!,
    ).x;
  return options.sort(
    (a, b) =>
      x(a.signalId) - x(b.signalId) ||
      a.edgeId.localeCompare(b.edgeId, undefined, { numeric: true }) ||
      a.id.localeCompare(b.id),
  );
}

function boundarySignal(
  network: GameState['network'],
  source: Signal,
  leg: Leg,
  mode: MovementMode,
) {
  return network.signals
    .filter(
      (sig) =>
        sig.id !== source.id &&
        (sig.interlockingId !== source.interlockingId || sig.shuntOnly) &&
        sig.position.edgeId === leg.edgeId &&
        sig.position.direction === leg.direction &&
        signalControlsMovement(network, sig, mode),
    )
    .sort(
      (a, b) => leg.direction * (a.position.distance - b.position.distance),
    )[0];
}

function shuntLimitDestination(distance: number): Destination {
  return { distance, signalId: undefined, shuntOnly: true };
}

function destinationCandidates(
  network: GameState['network'],
  source: Signal,
  leg: Leg,
): Destination[] {
  const mode = source.kind === 'semaphore' ? 'train' : 'shunt';
  const boundary = boundarySignal(network, source, leg, mode);
  const limit =
    mode === 'shunt'
      ? stopBoard(network, leg.edgeId, leg.direction, ['shuntLimit'])
      : undefined;
  const candidates: (Destination | null)[] = [
    boundary
      ? {
          distance:
            boundary.position.distance - leg.direction * SIGNAL_STOP_DISTANCE,
          signalId: boundary.id,
        }
      : null,
    limit ? shuntLimitDestination(limit.position.distance) : null,
    routeEndTrack(network, leg)
      ? { distance: routeEndDistance(network, leg), signalId: undefined }
      : null,
  ];
  return candidates.filter((x): x is Destination => !!x);
}

function routeDestination(
  network: GameState['network'],
  source: Signal,
  leg: Leg,
) {
  return (
    destinationCandidates(network, source, leg).sort(
      (a, b) => leg.direction * (a.distance - b.distance),
    )[0] ?? null
  );
}
