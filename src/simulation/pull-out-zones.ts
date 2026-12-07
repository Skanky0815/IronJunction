import type { Leg, Network, TrackPosition } from '../shared/types';
import { routeTo } from './track';

export type PullOutSpan = { edgeId: string; low: number; high: number };
export type PullOutZone = {
  signalId: string;
  markerId: string;
  spans: PullOutSpan[];
};

const cache = new WeakMap<Network, PullOutZone[]>();

function legStart(network: Network, leg: Leg, i: number, start: TrackPosition) {
  if (i === 0) return start.distance;
  return leg.direction === 1 ? 0 : network.edges[leg.edgeId].geometry.length;
}

function spans(
  network: Network,
  start: TrackPosition,
  legs: Leg[],
  total: number,
): PullOutSpan[] {
  let left = total;
  return legs.map((leg, i) => {
    const length = network.edges[leg.edgeId].geometry.length;
    const from = legStart(network, leg, i, start);
    const run = Math.min(leg.direction === 1 ? length - from : from, left);
    left -= run;
    const to = from + leg.direction * run;
    return {
      edgeId: leg.edgeId,
      low: Math.min(from, to),
      high: Math.max(from, to),
    };
  });
}

function buildZones(network: Network): PullOutZone[] {
  return (network.stopMarkers ?? []).flatMap((marker) => {
    const signal = network.signals.find((s) => s.id === marker.pullOutSignal);
    if (!signal) return [];
    const start = {
      ...signal.position,
      direction: -signal.position.direction as 1 | -1,
    };
    const { edgeId, distance } = marker.position;
    const route = routeTo(network, start, edgeId, distance, true);
    if (!route) return [];
    return [
      {
        signalId: signal.id,
        markerId: marker.id,
        spans: spans(network, start, route.legs, route.distance),
      },
    ];
  });
}

export function pullOutZones(network: Network) {
  let zones = cache.get(network);
  if (!zones) cache.set(network, (zones = buildZones(network)));
  return zones;
}

export function pullOutZoneAt(network: Network, edgeId: string, at: number) {
  return pullOutZones(network).find((zone) =>
    zone.spans.some(
      (span) => span.edgeId === edgeId && at >= span.low && at <= span.high,
    ),
  );
}
