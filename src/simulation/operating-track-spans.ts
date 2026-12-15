import type { Network } from '../shared/types';
import type { PullOutSpan } from './pull-out-zones';

function switchClearance(n: Network, switchId: string, edgeId: string) {
  return (
    n.turnouts.find((t) => t.switchId === switchId)?.clearance[edgeId] ?? 0
  );
}

function trackSpan(
  n: Network,
  edgeId: string,
  start = 0,
  end = 0,
): PullOutSpan[] {
  const edge = n.edges[edgeId];
  if (!edge || start + end >= edge.geometry.length) return [];
  return [{ edgeId, low: start, high: edge.geometry.length - end }];
}

export function stationTrackSpans(n: Network): PullOutSpan[] {
  const ids = new Set(n.stations?.flatMap((station) => station.trackIds));
  if (n.stations?.some((s) => s.id === 'kw')) ids.add('loop');
  const lineEdges = new Set(n.lines.flatMap((line) => line.edges));
  return [...ids].flatMap((id) => {
    if (lineEdges.has(id)) return [];
    const edge = n.edges[id];
    if (!edge) return [];
    const [from, to] = [edge.from, edge.to].map((nodeId) => {
      const sw = n.switches.find((s) => s.nodeId === nodeId);
      return sw ? switchClearance(n, sw.id, id) : 0;
    });
    return trackSpan(n, id, from, to);
  });
}

export function localPullOutSpans(n: Network): PullOutSpan[] {
  if (!n.stations?.some((s) => s.id === 'kw')) return [];
  const ra10 = n.stopMarkers.find((m) => m.id === 'Ra-Kw');
  const buffer = n.stopMarkers.find((m) => m.id === 'Sh-head');
  const east = n.edges.head;
  return [
    ...(ra10
      ? trackSpan(
          n,
          'line',
          ra10.position.distance,
          switchClearance(n, 'W1', 'line'),
        )
      : []),
    ...(buffer && east
      ? trackSpan(
          n,
          'head',
          switchClearance(n, 'W3', 'head'),
          east.geometry.length - buffer.position.distance,
        )
      : []),
  ];
}

export function stationTrackAt(n: Network, edgeId: string, at: number) {
  return stationTrackSpans(n).some(
    (span) => span.edgeId === edgeId && at >= span.low && at <= span.high,
  );
}

export function localPullOutAt(n: Network, edgeId: string, at: number) {
  return localPullOutSpans(n).some(
    (span) => span.edgeId === edgeId && at >= span.low && at <= span.high,
  );
}
