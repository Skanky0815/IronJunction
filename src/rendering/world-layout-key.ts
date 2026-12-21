import type { Network } from '../shared/types';
export function layoutKey(network: Network) {
  return JSON.stringify({
    station: network.stations?.[0]?.id,
    edges: Object.values(network.edges).map((e) => [
      e.id,
      e.name,
      e.from,
      e.to,
      e.geometry.segments,
      e.geometry.profile,
    ]),
    switches: network.switches.map((sw) => [
      sw.id,
      sw.nodeId,
      sw.stem,
      sw.branches,
    ]),
    signals: network.signals.map((s) => [
      s.id,
      s.kind,
      s.position,
      s.arms,
      s.interlockingId,
      s.distantFor,
    ]),
    boxes: network.interlockings,
    stopMarkers: network.stopMarkers,
  });
}
