import { localTracks } from './level-shunting';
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
  for (const id of localTracks(n).extra) ids.add(id);
  const lineEdges = new Set(n.lines.flatMap((line) => line.edges));
  return [...ids].flatMap((id) => {
    if (lineEdges.has(id)) return [];
    const edge = n.edges[id];
    if (!edge) return [];
    const [from, to] = [edge.from, edge.to].map((nodeId) => {
      const sw = n.switches.find((s) => s.nodeId === nodeId);
      return sw ? switchClearance(n, sw.id, id) : 0;
    });
    const boards = n.stopMarkers
      .filter(
        (m) =>
          m.platform &&
          m.board &&
          m.kind === 'stop' &&
          m.position.edgeId === id,
      )
      .map((m) => m.position.distance);
    if (boards.length < 2) return trackSpan(n, id, from, to);
    return trackSpan(
      n,
      id,
      Math.max(from, Math.min(...boards)),
      Math.max(to, edge.geometry.length - Math.max(...boards)),
    );
  });
}

export function localPullOutSpans(n: Network): PullOutSpan[] {
  return localTracks(n).pullOut.flatMap((id) => {
    const marker = n.stopMarkers.find((m) => m.id === id);
    if (!marker) return [];
    const { edgeId, distance, direction } = marker.position;
    const edge = n.edges[edgeId];
    const node = direction === 1 ? edge.from : edge.to;
    const sw = n.switches.find((x) => x.nodeId === node);
    const clearance = sw ? switchClearance(n, sw.id, edgeId) : 0;
    return direction === 1
      ? trackSpan(n, edgeId, clearance, edge.geometry.length - distance)
      : trackSpan(n, edgeId, distance, clearance);
  });
}
export function hasShuntLimit(n: Network, edgeId: string) {
  return n.stopMarkers.some(
    (m) => m.kind === 'shuntLimit' && m.position.edgeId === edgeId,
  );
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
