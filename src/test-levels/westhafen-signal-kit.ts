import type { Network, Signal, TrackPosition } from '../shared/types';

export const at = (
  edgeId: string,
  distance: number,
  direction: 1 | -1,
): TrackPosition => ({ edgeId, distance, direction });

export function signal(
  id: string,
  name: string,
  kind: Signal['kind'],
  position: TrackPosition,
  interlockingId: string,
  extras: Partial<Signal> = {},
): Signal {
  return {
    id,
    name,
    kind,
    position,
    interlockingId,
    enabled: true,
    ...extras,
  };
}

export function clearance(n: Network, node: string, edgeId: string) {
  const id = n.switches.find((sw) => sw.nodeId === node)!.id;
  return n.turnouts.find((t) => t.switchId === id)!.clearance[edgeId];
}

export function beforeEnd(n: Network, edgeId: string, switchId: string) {
  const length = n.edges[edgeId].geometry.length;
  return at(edgeId, length - clearance(n, switchId, edgeId) - 3, 1);
}

export function afterStart(n: Network, edgeId: string, switchId: string) {
  return at(edgeId, clearance(n, switchId, edgeId) + 3, -1);
}

export function back(position: TrackPosition, metres: number): TrackPosition {
  return {
    ...position,
    distance: position.distance - position.direction * metres,
  };
}

type Row = [
  id: string,
  name: string,
  kind: Signal['kind'],
  position: TrackPosition,
  box: string,
  extras?: Partial<Signal>,
];

export const build = (rows: Row[]) =>
  rows.map(([id, name, kind, position, box, extras]) =>
    signal(id, name, kind, position, box, extras),
  );
