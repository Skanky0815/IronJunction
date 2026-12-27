import { depot } from '../simulation/level-depot';
import type { Network } from '../shared/types';
export function layoutKey(network: Network) {
  const table = depot(network)?.table;
  const edges = Object.values(network.edges).filter(
    (e) => e.id !== table?.edge,
  );
  return JSON.stringify({
    table,
    station: network.stations?.[0]?.id,
    edges: edges.map(edgeKey),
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

function edgeKey(e: Network['edges'][string]) {
  return [e.id, e.name, e.from, e.to, e.geometry.segments, e.geometry.profile];
}
