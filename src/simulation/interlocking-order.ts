import type { Network, Point, Signal, Switch } from '../shared/types';
import { sortWestToEast } from '../shared/west-to-east';
import { sample } from './geometry';

export function signalPoint(network: Network, signal: Signal): Point {
  const { edgeId, distance } = signal.position;
  return sample(network.edges[edgeId].geometry, distance);
}

export function switchPoint(network: Network, sw: Switch): Point {
  return network.nodes[sw.nodeId].point;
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
