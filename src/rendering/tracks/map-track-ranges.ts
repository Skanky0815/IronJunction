import type { Network, Switch } from '../../shared/types';

export type TrackRange = { low: number; high: number };

function wanted(n: Network, sw: Switch, edgeId: string) {
  const length = n.edges[edgeId].geometry.length;
  return sw.stem === edgeId
    ? Math.min(4.8, length)
    : Math.min(
        n.turnouts.find((t) => t.switchId === sw.id)!.clearance[edgeId],
        length,
      );
}

export function turnoutVisualExtent(n: Network, sw: Switch, edgeId: string) {
  const edge = n.edges[edgeId],
    own = wanted(n, sw, edgeId);
  const other = n.switches.find(
    (s) =>
      s.id !== sw.id &&
      s.nodeId !== sw.nodeId &&
      [s.stem, ...s.branches].includes(edgeId),
  );
  const total = own + (other ? wanted(n, other, edgeId) : 0);
  return total > edge.geometry.length
    ? (edge.geometry.length * own) / total
    : own;
}

export function turnoutTrackRanges(n: Network): Record<string, TrackRange[]> {
  const ranges = Object.fromEntries(
    Object.keys(n.edges).map((id) => [id, [] as TrackRange[]]),
  );
  for (const sw of n.switches)
    for (const id of [sw.stem, ...sw.branches]) {
      const edge = n.edges[id],
        extent = turnoutVisualExtent(n, sw, id);
      ranges[id].push(
        edge.from === sw.nodeId
          ? { low: 0, high: extent }
          : { low: edge.geometry.length - extent, high: edge.geometry.length },
      );
    }
  return ranges;
}
