import { objectSite } from './object-placement';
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
  z?: number;
  halfLength: number;
  halfWidth: number;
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

export function engineShedSite(network: Network): ShedSite | null {
  const site = objectSite(network, 'engineShed');
  if (site)
    return {
      ...site,
      variant: 'complete',
      halfLength: SHED_HALF_LENGTH,
      halfWidth: SHED_HALF_WIDTH,
    };
  if (network.stations?.length || !network.engineShed) return null;
  return singleShedSite(network.engineShed.edgeId, network);
}
export function insideEngineShed(p: Point, site: ShedSite) {
  const dx = p.x - site.x,
    dy = p.y - site.y,
    c = Math.cos(site.angle),
    s = Math.sin(site.angle);
  return (
    Math.abs(dx * c + dy * s) < site.halfLength &&
    Math.abs(-dx * s + dy * c) < site.halfWidth
  );
}
