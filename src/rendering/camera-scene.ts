import type { Network, Point } from '../shared/types';
import { portalNodeId, portalPoint } from '../simulation/portals';

export type Box = { minX: number; maxX: number; minY: number; maxY: number };

export type PortalEnd = {
  nodeId: string;
  point: Point;
  hidden: number;
  limit?: { axis: 'x' | 'y'; boundary: number };
};

export function portalEnds(
  network: Network,
  margin: number,
  limits?: Record<string, NonNullable<PortalEnd['limit']>>,
): PortalEnd[] {
  return network.portals.map((portal) => ({
    nodeId: portalNodeId(network, portal),
    point: portalPoint(network, portal),
    hidden: portal.zone + margin,
    limit: limits?.[portal.id],
  }));
}

export function siteBox(
  network: Network,
  ends: PortalEnd[],
  margin: number,
): Box {
  const outer = new Set(ends.map((end) => end.nodeId));
  const points = Object.values(network.nodes)
    .filter((node) => !outer.has(node.id))
    .map((node) => node.point);
  return {
    minX: Math.min(...points.map((p) => p.x)) - margin,
    maxX: Math.max(...points.map((p) => p.x)) + margin,
    minY: Math.min(...points.map((p) => p.y)) - margin,
    maxY: Math.max(...points.map((p) => p.y)) + margin,
  };
}

export function hiddenLimits(site: Box, ends: PortalEnd[]): Box {
  const limits = {
    minX: -Infinity,
    maxX: Infinity,
    minY: -Infinity,
    maxY: Infinity,
  };
  for (const { point: p, hidden, limit } of ends) {
    if (limit) {
      const { axis, boundary } = limit;
      const low = axis === 'x' ? 'minX' : 'minY';
      const high = axis === 'x' ? 'maxX' : 'maxY';
      if (p[axis] < site[low])
        limits[low] = Math.max(limits[low], boundary, p[axis] + hidden);
      if (p[axis] > site[high])
        limits[high] = Math.min(limits[high], boundary, p[axis] - hidden);
      continue;
    }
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

export type SceneBounds = Box & { lockX: boolean; lockY: boolean };

export function sceneBox(site: Box, limits: Box): SceneBounds {
  return {
    minX: towardsLimit(site.minX, limits.minX, -1),
    maxX: towardsLimit(site.maxX, limits.maxX, 1),
    minY: towardsLimit(site.minY, limits.minY, -1),
    maxY: towardsLimit(site.maxY, limits.maxY, 1),
    lockX: Number.isFinite(limits.minX) || Number.isFinite(limits.maxX),
    lockY: Number.isFinite(limits.minY) || Number.isFinite(limits.maxY),
  };
}
