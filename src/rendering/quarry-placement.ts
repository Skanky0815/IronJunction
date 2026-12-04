import type { Network, Point } from '../shared/types';
import { quarrySite } from '../simulation/quarry-site';

export function quarryPlacement(network: Network) {
  return quarrySite(network);
}

export function containsQuarry(network: Network, p: Point) {
  const site = quarryPlacement(network);
  const dx = p.x - site.x,
    dy = p.y - site.y;
  const x = dx * Math.cos(site.angle) + dy * Math.sin(site.angle);
  const y = -dx * Math.sin(site.angle) + dy * Math.cos(site.angle);
  return x >= -31 && x <= 10 && y >= -22 && y <= 3.5;
}
