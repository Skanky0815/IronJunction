import type { Network, Point, Signal, Switch } from '../shared/types';
import { sample } from './geometry';

export function signalPoint(network: Network, signal: Signal): Point {
  const { edgeId, distance } = signal.position;
  return sample(network.edges[edgeId].geometry, distance);
}

export function switchPoint(network: Network, sw: Switch): Point {
  return network.nodes[sw.nodeId].point;
}

export function sortWestToEast<T>(items: T[], point: (item: T) => Point) {
  return items
    .map((item) => ({ item, p: point(item) }))
    .sort((a, b) => a.p.x - b.p.x || a.p.y - b.p.y)
    .map(({ item }) => item);
}

export function mainInterlocking(network: Network) {
  const boxes = network.interlockings;
  return (
    sortWestToEast(
      boxes.filter((b) => b.switchIds.length),
      (b) => b.point,
    )[0] ?? boxes[0]
  );
}
