import { sample } from '../simulation/geometry';
import type { Network, Point } from '../shared/types';
import {
  SHED_HALF_LENGTH,
  SHED_HALF_WIDTH,
  SINGLE_ENGINE_SHED,
} from './engine-shed-layout';

export type ShedSite = {
  x: number;
  y: number;
  angle: number;
  variant: 'complete' | 'single';
  halfLength: number;
  halfWidth: number;
};

export const ENGINE_SHED_SITE: ShedSite = {
  x: 72.5,
  y: 367.25,
  angle: 0,
  variant: 'complete',
  halfLength: SHED_HALF_LENGTH,
  halfWidth: SHED_HALF_WIDTH,
};
export const WATER_TOWER_SITE = {
  x: 62,
  y: 395.5,
  angle: (200 * Math.PI) / 180,
};

export function singleShedSite(edgeId: string, network: Network): ShedSite {
  const geometry = network.edges[edgeId].geometry,
    end = sample(geometry, geometry.length),
    halfLength = SINGLE_ENGINE_SHED.length / 2,
    back = halfLength - 3.5;
  return {
    x: end.x - Math.cos(end.angle) * back,
    y: end.y - Math.sin(end.angle) * back,
    angle: end.angle + Math.PI,
    variant: 'single',
    halfLength,
    halfWidth: SINGLE_ENGINE_SHED.width / 2,
  };
}

export function engineShedSite(network?: Network): ShedSite | null {
  if (!network || network.edges.standby) return ENGINE_SHED_SITE;
  const shed = network.engineShed;
  return shed ? singleShedSite(shed.edgeId, network) : null;
}

export function insideEngineShed(p: Point, site = ENGINE_SHED_SITE) {
  const dx = p.x - site.x,
    dy = p.y - site.y,
    c = Math.cos(site.angle),
    s = Math.sin(site.angle);
  return (
    Math.abs(dx * c + dy * s) < site.halfLength &&
    Math.abs(-dx * s + dy * c) < site.halfWidth
  );
}

export const DEPOT_APRON: Point[] = [
  { x: 50, y: 355 },
  { x: 106, y: 355 },
  { x: 126, y: 372 },
  { x: 126, y: 402 },
  { x: 50, y: 402 },
];
