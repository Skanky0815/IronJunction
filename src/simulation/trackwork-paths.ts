import type { Network, TrackEdge } from '../shared/types';
import { outward } from './trackwork-primitives';

type Step = { edge: TrackEdge; nodeId: string };

function farNode(edge: TrackEdge, nodeId: string) {
  return edge.from === nodeId ? edge.to : edge.from;
}

function continuation(n: Network, edge: TrackEdge, nodeId: string) {
  const sw = n.switches.find((s) => s.nodeId === nodeId);
  if (sw) {
    if (sw.branches.includes(edge.id)) return n.edges[sw.stem];
    if (sw.stem === edge.id) return n.edges[sw.branches[0]];
    return null;
  }
  const others = Object.values(n.edges).filter(
    (e) => e.id !== edge.id && (e.from === nodeId || e.to === nodeId),
  );
  return others.length === 1 ? others[0] : null;
}

function steps(n: Network, edge: TrackEdge, nodeId: string, limit: number) {
  const result: Step[] = [{ edge, nodeId }];
  let total = edge.geometry.length;
  while (total < limit && result.length < 4) {
    const last = result.at(-1)!,
      node = farNode(last.edge, last.nodeId),
      next = continuation(n, last.edge, node);
    if (!next) break;
    result.push({ edge: next, nodeId: node });
    total += next.geometry.length;
  }
  return result;
}

export function pathReach(
  n: Network,
  edge: TrackEdge,
  nodeId: string,
  limit: number,
) {
  return Math.min(
    limit,
    steps(n, edge, nodeId, limit).reduce(
      (sum, s) => sum + s.edge.geometry.length,
      0,
    ),
  );
}

export function pathOutward(
  n: Network,
  edge: TrackEdge,
  nodeId: string,
  d: number,
  offset = 0,
) {
  let rest = d;
  const route = steps(n, edge, nodeId, d);
  for (const [i, step] of route.entries()) {
    const length = step.edge.geometry.length;
    if (rest <= length || i === route.length - 1)
      return outward(step.edge, step.nodeId, Math.min(rest, length), offset);
    rest -= length;
  }
  return outward(edge, nodeId, d, offset);
}
