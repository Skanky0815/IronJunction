import type { Network, TrackPosition } from '../../shared/types';
import { sample } from '../../simulation/geometry';

const PROBE_METERS = 6;
const TIGHT_RADIUS = 160;
const CURVE_RADIUS = 300;
const TURNOUT_RADIUS = 450;
const TURNOUT_METERS = 45;
const SLOWEST = 1;
const FULL_FROM = 4;

const branchEdges = new WeakMap<Network, Set<string>>();

function turnoutBranches(network: Network) {
  const known = branchEdges.get(network);
  if (known) return known;
  const edges = new Set(network.switches.flatMap((sw) => sw.branches));
  branchEdges.set(network, edges);
  return edges;
}

export function radiusAt(
  network: Network,
  { edgeId, distance }: Pick<TrackPosition, 'edgeId' | 'distance'>,
) {
  const { geometry } = network.edges[edgeId];
  const from = Math.max(0, distance - PROBE_METERS);
  const to = Math.min(geometry.length, distance + PROBE_METERS);
  const turn = sample(geometry, to).angle - sample(geometry, from).angle;
  const bend = Math.abs(Math.atan2(Math.sin(turn), Math.cos(turn)));
  return bend > 1e-6 ? (to - from) / bend : Infinity;
}

export function curveSqueal(
  network: Network,
  at: Pick<TrackPosition, 'edgeId' | 'distance'>,
  speed: number,
) {
  if (speed <= SLOWEST) return 0;
  const { length } = network.edges[at.edgeId].geometry;
  const nearEnd =
    Math.min(at.distance, length - at.distance) < TURNOUT_METERS &&
    turnoutBranches(network).has(at.edgeId);
  const widest = nearEnd ? TURNOUT_RADIUS : CURVE_RADIUS;
  const tightness = (widest - radiusAt(network, at)) / (widest - TIGHT_RADIUS);
  const pace = Math.min(1, (speed - SLOWEST) / (FULL_FROM - SLOWEST));
  return Math.max(0, Math.min(1, tightness)) * pace;
}
