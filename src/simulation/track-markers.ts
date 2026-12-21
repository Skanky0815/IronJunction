import type { Network, StopMarker, TrackPosition } from '../shared/types';
export function marker(
  id: string,
  kind: StopMarker['kind'],
  name: string,
  board: boolean,
  position: TrackPosition,
): StopMarker {
  return { id, kind, name, board, position, platform: false };
}

export function edgeLength(network: Network, edgeId: string) {
  return network.edges[edgeId].geometry.length;
}

export function bufferStop(
  network: Network,
  id: string,
  name: string,
): StopMarker {
  const edge = network.edges[id],
    deadEnd = Object.values(network.edges).some(
      (e) => e.id !== id && (e.from === edge.to || e.to === edge.to),
    )
      ? edge.from
      : edge.to;
  const toEnd = deadEnd === edge.to;
  return marker(`Sh-${id}`, 'bufferStop', name, true, {
    edgeId: id,
    distance: toEnd ? edgeLength(network, id) - 10 : 10,
    direction: toEnd ? 1 : -1,
  });
}
