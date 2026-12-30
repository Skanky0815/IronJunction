import type { Network, Signal, TrackPosition } from '../shared/types';

type Options = Partial<
  Omit<Signal, 'id' | 'name' | 'kind' | 'position' | 'interlockingId' | 'form'>
>;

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
  extras: Options = {},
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
  const id = n.switches.find((sw) => sw.nodeId === node)?.id;
  const distance = n.turnouts.find((t) => t.switchId === id)?.clearance[edgeId];
  if (distance === undefined)
    throw Error(`Kein Freimeldepunkt für ${edgeId} an ${node}.`);
  return distance;
}

export function beforeEnd(
  n: Network,
  edgeId: string,
  node = n.edges[edgeId].to,
) {
  const length = n.edges[edgeId].geometry.length;
  return at(edgeId, length - clearance(n, node, edgeId) - 3, 1);
}

export function afterStart(
  n: Network,
  edgeId: string,
  node = n.edges[edgeId].from,
) {
  return at(edgeId, clearance(n, node, edgeId) + 3, -1);
}

export const fromEnd = (n: Network, edgeId: string, metres: number) =>
  at(edgeId, n.edges[edgeId].geometry.length - metres, 1);

export function back(position: TrackPosition, metres: number): TrackPosition {
  return {
    ...position,
    distance: position.distance - position.direction * metres,
  };
}

export const build = (rows: Parameters<typeof signal>[]) =>
  rows.map((row) => signal(...row));

type BlockFace = {
  main: string;
  distant: string;
  name: string;
  position: TrackPosition;
  advance: TrackPosition;
};

export function blockSignals(post: string, faces: BlockFace[]) {
  const mains = faces.map(({ main, name, position }) =>
    signal(main, name, 'semaphore', position, post, {
      arms: 1,
      blockPost: post,
    }),
  );
  const distant = faces.map(({ main, distant, advance }) =>
    signal(
      distant,
      `Vorsignal des Blocksignals ${main}`,
      'distant',
      advance,
      post,
      { distantFor: main },
    ),
  );
  return [...mains, ...distant];
}
