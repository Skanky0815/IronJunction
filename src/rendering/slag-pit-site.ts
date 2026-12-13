import { point, project } from './modular/assembly';
import { RAIL_LEVEL } from './track-style';
import type { Network, Point } from '../shared/types';
import { sample } from '../simulation/geometry';
import { slagPitSpan, PIT_LENGTH } from '../simulation/slag-pit';

export function slagPitSite(network: Network) {
  const span = slagPitSpan(network);
  if (!span) return null;
  const { low, high } = span;
  const pose = sample(network.edges[span.edgeId].geometry, (low + high) / 2);
  return { ...pose, low, high, edgeId: span.edgeId };
}

export function pitTerrain(network: Network, height: (p: Point) => number) {
  const site = slagPitSite(network);
  if (!site) return height;
  const c = Math.cos(site.angle),
    s = Math.sin(site.angle);
  return (p: Point) => {
    const x = p.x - site.x,
      y = p.y - site.y;
    if (
      Math.abs(x) < 10 &&
      Math.abs(y) < 10 &&
      Math.abs(x * c + y * s) < PIT_LENGTH / 2 &&
      Math.abs(y * c - x * s) < 1.17
    )
      return -1;
    return height(p);
  };
}

export function pitHit(network: Network, p: Point) {
  const pit = slagPitSite(network);
  if (!pit) return null;
  const center = project(point(pit.x, pit.y, RAIL_LEVEL - 0.12));
  const dx = p.x - center.x,
    dy = p.y - center.y;
  const x = dx * Math.cos(pit.angle) + dy * Math.sin(pit.angle);
  const y = dy * Math.cos(pit.angle) - dx * Math.sin(pit.angle);
  return Math.abs(x) <= PIT_LENGTH / 2 && Math.abs(y) <= 2.05 ? pit : null;
}
