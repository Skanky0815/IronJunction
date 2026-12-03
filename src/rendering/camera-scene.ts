import type { Network, Point } from '../shared/types';

export type Box = { minX: number; maxX: number; minY: number; maxY: number };

export function lineEnds(network: Network): Point[] {
  const degree = new Map<string, string[]>();
  for (const edge of Object.values(network.edges))
    for (const node of [edge.from, edge.to])
      degree.set(node, [...(degree.get(node) ?? []), edge.id]);
  const buffered = new Set(
    network.stopMarkers
      .filter((m) => m.kind === 'bufferStop')
      .map((m) => m.position.edgeId),
  );
  return [...degree.entries()]
    .filter(([, edges]) => edges.length === 1 && !buffered.has(edges[0]))
    .map(([id]) => network.nodes[id].point);
}

export function siteBox(network: Network, ends: Point[], margin: number): Box {
  const points = Object.values(network.nodes)
    .map((node) => node.point)
    .filter((p) => !ends.includes(p));
  return {
    minX: Math.min(...points.map((p) => p.x)) - margin,
    maxX: Math.max(...points.map((p) => p.x)) + margin,
    minY: Math.min(...points.map((p) => p.y)) - margin,
    maxY: Math.max(...points.map((p) => p.y)) + margin,
  };
}

export function hiddenLimits(site: Box, ends: Point[], hidden: number): Box {
  const limits = {
    minX: -Infinity,
    maxX: Infinity,
    minY: -Infinity,
    maxY: Infinity,
  };
  for (const p of ends) {
    if (p.x < site.minX) limits.minX = Math.max(limits.minX, p.x + hidden);
    if (p.x > site.maxX) limits.maxX = Math.min(limits.maxX, p.x - hidden);
    if (p.y < site.minY) limits.minY = Math.max(limits.minY, p.y + hidden);
    if (p.y > site.maxY) limits.maxY = Math.min(limits.maxY, p.y - hidden);
  }
  return limits;
}

function towardsLimit(site: number, limit: number, outward: -1 | 1) {
  if (!Number.isFinite(limit)) return site;
  return outward === -1 ? Math.min(site, limit) : Math.max(site, limit);
}

function widen(
  low: number,
  high: number,
  size: number,
  limit: Box,
  x: boolean,
) {
  const extra = Math.max(0, size - (high - low)) / 2;
  return [
    Math.min(low, Math.max(x ? limit.minX : limit.minY, low - extra)),
    Math.max(high, Math.min(x ? limit.maxX : limit.maxY, high + extra)),
  ];
}

export function sceneBox(site: Box, limits: Box): Box {
  const minX = towardsLimit(site.minX, limits.minX, -1),
    maxX = towardsLimit(site.maxX, limits.maxX, 1),
    minY = towardsLimit(site.minY, limits.minY, -1),
    maxY = towardsLimit(site.maxY, limits.maxY, 1);
  const size = Math.max(maxX - minX, maxY - minY);
  const [x0, x1] = widen(minX, maxX, size, limits, true);
  const [y0, y1] = widen(minY, maxY, size, limits, false);
  return { minX: x0, maxX: x1, minY: y0, maxY: y1 };
}
