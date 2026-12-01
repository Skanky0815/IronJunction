import type {
  GameState,
  Network,
  RouteReservation,
  Signal,
} from '../shared/types';
import { occupancy } from './track';

// Track blocks partition the network into detection sections. Limits are
// derived from what stands on the track:
// - main signals (a block ends at the signal),
// - fouling points (Grenzzeichen) of every turnout: the turnout area up to its
//   fouling points forms a block of its own, shared by stem and branches.
// Plain track between two limits is one block, also across simple joints of
// two edges. Additional signals therefore split blocks without further data.
export type BlockRange = { edgeId: string; low: number; high: number };
export type TrackBlock = {
  id: string;
  kind: 'track' | 'switch';
  name: string;
  ranges: BlockRange[];
  signalIds: string[]; // main signals standing at a limit of the block
};
export type BlockState = 'free' | 'reserved' | 'occupied';
const EPS = 1e-6;
const DEFAULT_SWITCH_AREA = 5;
const SIGNAL_SNAP = 5; // m, safety margin beyond the fouling point

export function blockLimitSignal(signal: Signal) {
  return signal.kind === 'semaphore';
}
// Turnout area on one edge, from the turnout up to its fouling point. A main
// signal standing just beyond the fouling point (within the safety margin)
// limits the area instead, so no splinter block remains between both.
function rawSwitchArea(network: Network, nodeId: string, edgeId: string) {
  const sw = network.switches.find((sw) => sw.nodeId === nodeId);
  if (!sw) return 0;
  const edge = network.edges[edgeId],
    area =
      network.turnouts.find((t) => t.switchId === sw.id)?.clearance[edgeId] ??
      DEFAULT_SWITCH_AREA;
  const fromNode = (d: number) =>
    edge.from === nodeId ? d : edge.geometry.length - d;
  const snapped = network.signals
    .filter((sig) => blockLimitSignal(sig) && sig.position.edgeId === edgeId)
    .map((sig) => fromNode(sig.position.distance))
    .filter((d) => d > area + EPS && d <= area + SIGNAL_SNAP + EPS)
    .sort((a, b) => a - b)[0];
  return snapped ?? area;
}
// Turnout areas at both ends of an edge; only if they would overlap on a very
// short edge are they shortened proportionally.
function switchArea(network: Network, nodeId: string, edgeId: string) {
  const edge = network.edges[edgeId],
    own = rawSwitchArea(network, nodeId, edgeId),
    other = rawSwitchArea(
      network,
      edge.from === nodeId ? edge.to : edge.from,
      edgeId,
    ),
    length = edge.geometry.length;
  return own + other > length ? (own * length) / (own + other) : own;
}
function buildBlocks(network: Network): TrackBlock[] {
  const limits = network.signals.filter(blockLimitSignal);
  const blocks: TrackBlock[] = network.switches.map((sw) => ({
    id: `block-${sw.id}`,
    kind: 'switch',
    name: `Weichenbereich ${sw.id}`,
    ranges: Object.values(network.edges)
      .filter((e) => e.from === sw.nodeId || e.to === sw.nodeId)
      .map((e) => {
        const area = switchArea(network, sw.nodeId, e.id),
          length = e.geometry.length;
        return e.from === sw.nodeId
          ? { edgeId: e.id, low: 0, high: area }
          : { edgeId: e.id, low: length - area, high: length };
      }),
    signalIds: [],
  }));
  // Plain intervals per edge between turnout areas and main signals.
  type Interval = BlockRange & { key: number };
  const intervals: Interval[] = [];
  for (const edge of Object.values(network.edges)) {
    const length = edge.geometry.length,
      low = switchArea(network, edge.from, edge.id),
      high = length - switchArea(network, edge.to, edge.id);
    const cuts = [
      low,
      ...limits
        .map((sig) => sig.position)
        .filter(
          (p) =>
            p.edgeId === edge.id &&
            p.distance > low + EPS &&
            p.distance < high - EPS,
        )
        .map((p) => p.distance),
      high,
    ].sort((a, b) => a - b);
    for (let i = 0; i < cuts.length - 1; i++)
      if (cuts[i + 1] - cuts[i] > EPS)
        intervals.push({
          edgeId: edge.id,
          low: cuts[i],
          high: cuts[i + 1],
          key: intervals.length,
        });
  }
  // Join intervals meeting at a simple joint (no turnout, no main signal).
  const parent = intervals.map((_, i) => i);
  const find = (i: number): number =>
    parent[i] === i ? i : (parent[i] = find(parent[i]));
  const signalAt = (edgeId: string, distance: number) =>
    limits.some(
      (sig) =>
        sig.position.edgeId === edgeId &&
        Math.abs(sig.position.distance - distance) < EPS,
    );
  for (const nodeId of Object.keys(network.nodes)) {
    if (network.switches.some((sw) => sw.nodeId === nodeId)) continue;
    const ends = intervals.filter((iv) => {
      const edge = network.edges[iv.edgeId];
      return (
        (edge.from === nodeId && iv.low < EPS) ||
        (edge.to === nodeId && iv.high > edge.geometry.length - EPS)
      );
    });
    if (ends.length !== 2) continue;
    if (
      ends.some((iv) => {
        const edge = network.edges[iv.edgeId];
        return signalAt(
          iv.edgeId,
          edge.from === nodeId ? 0 : edge.geometry.length,
        );
      })
    )
      continue;
    parent[find(ends[0].key)] = find(ends[1].key);
  }
  const groups = new Map<number, Interval[]>();
  for (const iv of intervals) {
    const root = find(iv.key);
    groups.set(root, [...(groups.get(root) ?? []), iv]);
  }
  for (const group of groups.values()) {
    const ranges = group.map(({ edgeId, low, high }) => ({
      edgeId,
      low,
      high,
    }));
    const longest = ranges.reduce((a, b) =>
      b.high - b.low > a.high - a.low ? b : a,
    );
    blocks.push({
      id: `block-${ranges[0].edgeId}-${Math.round(ranges[0].low)}`,
      kind: 'track',
      name: network.edges[longest.edgeId].name,
      ranges,
      signalIds: limits
        .filter((sig) =>
          ranges.some(
            (r) =>
              r.edgeId === sig.position.edgeId &&
              (Math.abs(sig.position.distance - r.low) < EPS ||
                Math.abs(sig.position.distance - r.high) < EPS),
          ),
        )
        .map((sig) => sig.id),
    });
  }
  return blocks;
}
const cache = new WeakMap<Network, { key: string; blocks: TrackBlock[] }>();
export function trackBlocks(network: Network): TrackBlock[] {
  const key = JSON.stringify([
    Object.keys(network.edges),
    network.switches.map((sw) => sw.id),
    network.signals.map((sig) => [sig.id, sig.kind, sig.position]),
  ]);
  const cached = cache.get(network);
  if (cached?.key === key) return cached.blocks;
  const blocks = buildBlocks(network);
  cache.set(network, { key, blocks });
  return blocks;
}
export function blockTouches(
  block: TrackBlock,
  part: { edgeId: string; low: number; high: number },
) {
  return block.ranges.some(
    (r) =>
      part.edgeId === r.edgeId &&
      Math.min(r.high, part.high) - Math.max(r.low, part.low) > EPS,
  );
}
// The plain track block containing the given position.
export function blockAt(network: Network, edgeId: string, distance: number) {
  return trackBlocks(network).find(
    (block) =>
      block.kind === 'track' &&
      block.ranges.some(
        (r) =>
          r.edgeId === edgeId &&
          distance >= r.low - EPS &&
          distance <= r.high + EPS,
      ),
  );
}
export function blockStates(s: GameState, blocks: TrackBlock[]) {
  const parts = occupancy(s),
    sections = [
      ...s.reservations.flatMap((r) => r.sections),
      ...s.preparedRoutes.flatMap((p) => p.reservation.sections),
    ];
  return new Map<string, BlockState>(
    blocks.map((block) => [
      block.id,
      parts.some((o) => blockTouches(block, o))
        ? 'occupied'
        : sections.some((x) => blockTouches(block, x))
          ? 'reserved'
          : 'free',
    ]),
  );
}
export function blockState(s: GameState, block: TrackBlock): BlockState {
  return blockStates(s, [block]).get(block.id)!;
}
// Track clear detection for train routes: every block entered by the route
// must be free of other vehicles. Blocks the train itself already occupies
// (e.g. departing from a partly occupied track) are checked along the path
// only, by the regular section check.
export function trainRouteObstruction(
  s: GameState,
  r: Pick<RouteReservation, 'consistId' | 'sections'>,
): TrackBlock | null {
  const parts = occupancy(s),
    own = parts.filter((o) => o.consistId === r.consistId),
    others = parts.filter((o) => o.consistId !== r.consistId);
  for (const block of trackBlocks(s.network)) {
    if (!r.sections.some((section) => blockTouches(block, section))) continue;
    if (own.some((o) => blockTouches(block, o))) continue;
    if (others.some((o) => blockTouches(block, o))) return block;
  }
  return null;
}
export type BlockReport = {
  block: TrackBlock;
  state: BlockState;
  occupants: string[]; // consist ids standing in the block
  routes: RouteReservation[]; // routes (incl. prepared/used) reserving it
};
// Authoritative track occupancy display, derived from the current snapshot.
export function blockReports(s: GameState, blocks = trackBlocks(s.network)) {
  const parts = occupancy(s),
    routes = [...s.reservations, ...s.preparedRoutes.map((p) => p.reservation)];
  return blocks.map((block): BlockReport => {
    const occupants = [
      ...new Set(
        parts.filter((o) => blockTouches(block, o)).map((o) => o.consistId),
      ),
    ];
    const reserving = routes.filter((r) =>
      r.sections.some((section) => blockTouches(block, section)),
    );
    return {
      block,
      state: occupants.length
        ? 'occupied'
        : reserving.length
          ? 'reserved'
          : 'free',
      occupants,
      routes: reserving,
    };
  });
}
