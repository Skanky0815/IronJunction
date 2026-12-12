import { switchLabel } from '../shared/switch-labels';
import type { Network, Signal, Switch, TrackEdge } from '../shared/types';

export type BlockRange = { edgeId: string; low: number; high: number };
export type TrackBlock = {
  id: string;
  kind: 'track' | 'switch';
  name: string;
  ranges: BlockRange[];
  signalIds: string[];
};
export const BLOCK_EPS = 1e-6;
const EPS = BLOCK_EPS;
const DEFAULT_SWITCH_AREA = 5;
const SIGNAL_SNAP = 5;

type Interval = BlockRange & { key: number };

export function blockLimitSignal(signal: Signal) {
  return signal.kind === 'semaphore';
}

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

function switchBlock(network: Network, sw: Switch): TrackBlock {
  return {
    id: `block-${sw.id}`,
    kind: 'switch',
    name: `Weichenbereich ${switchLabel(network, sw.id)}`,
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
  };
}

function edgeCuts(network: Network, edge: TrackEdge, limits: Signal[]) {
  const low = switchArea(network, edge.from, edge.id),
    high = edge.geometry.length - switchArea(network, edge.to, edge.id);
  return [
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
}

function trackIntervals(network: Network, limits: Signal[]) {
  const intervals: Interval[] = [];
  for (const edge of Object.values(network.edges)) {
    const cuts = edgeCuts(network, edge, limits);
    for (let i = 0; i < cuts.length - 1; i++)
      if (cuts[i + 1] - cuts[i] > EPS)
        intervals.push({
          edgeId: edge.id,
          low: cuts[i],
          high: cuts[i + 1],
          key: intervals.length,
        });
  }
  return intervals;
}

function unionFind(size: number) {
  const parent = Array.from({ length: size }, (_, i) => i);
  const find = (i: number): number =>
    parent[i] === i ? i : (parent[i] = find(parent[i]));
  const union = (a: number, b: number) => {
    parent[find(a)] = find(b);
  };
  return { find, union };
}

function signalAt(limits: Signal[], edgeId: string, distance: number) {
  return limits.some(
    (sig) =>
      sig.position.edgeId === edgeId &&
      Math.abs(sig.position.distance - distance) < EPS,
  );
}

function intervalsEndingAt(
  network: Network,
  intervals: Interval[],
  nodeId: string,
) {
  return intervals.filter((iv) => {
    const edge = network.edges[iv.edgeId];
    return (
      (edge.from === nodeId && iv.low < EPS) ||
      (edge.to === nodeId && iv.high > edge.geometry.length - EPS)
    );
  });
}

function separatedBySignal(
  network: Network,
  ends: Interval[],
  nodeId: string,
  limits: Signal[],
) {
  return ends.some((iv) => {
    const edge = network.edges[iv.edgeId];
    return signalAt(
      limits,
      iv.edgeId,
      edge.from === nodeId ? 0 : edge.geometry.length,
    );
  });
}

function groupIntervals(
  network: Network,
  intervals: Interval[],
  limits: Signal[],
) {
  const { find, union } = unionFind(intervals.length);
  for (const nodeId of Object.keys(network.nodes)) {
    if (network.switches.some((sw) => sw.nodeId === nodeId)) continue;
    const ends = intervalsEndingAt(network, intervals, nodeId);
    if (ends.length !== 2) continue;
    if (separatedBySignal(network, ends, nodeId, limits)) continue;
    union(ends[0].key, ends[1].key);
  }
  const groups = new Map<number, Interval[]>();
  for (const iv of intervals) {
    const root = find(iv.key);
    groups.set(root, [...(groups.get(root) ?? []), iv]);
  }
  return groups;
}

function bordersOf(ranges: BlockRange[], limits: Signal[]) {
  return limits
    .filter((sig) =>
      ranges.some(
        (r) =>
          r.edgeId === sig.position.edgeId &&
          (Math.abs(sig.position.distance - r.low) < EPS ||
            Math.abs(sig.position.distance - r.high) < EPS),
      ),
    )
    .map((sig) => sig.id);
}

function trackBlock(
  network: Network,
  group: Interval[],
  limits: Signal[],
): TrackBlock {
  const ranges = group.map(({ edgeId, low, high }) => ({ edgeId, low, high }));
  const longest = ranges.reduce((a, b) =>
    b.high - b.low > a.high - a.low ? b : a,
  );
  return {
    id: `block-${ranges[0].edgeId}-${Math.round(ranges[0].low)}`,
    kind: 'track',
    name: network.edges[longest.edgeId].name,
    ranges,
    signalIds: bordersOf(ranges, limits),
  };
}

export function buildBlocks(network: Network): TrackBlock[] {
  const limits = network.signals.filter(blockLimitSignal);
  const blocks = network.switches.map((sw) => switchBlock(network, sw));
  const intervals = trackIntervals(network, limits);
  for (const group of groupIntervals(network, intervals, limits).values())
    blocks.push(trackBlock(network, group, limits));
  return blocks;
}
