import type { Network, Point, TrackGeometry, Switch } from '../shared/types';
import { nearest, offsetSample } from '../simulation/geometry';
import { heightAt } from '../simulation/track-height';
import { heightOffset } from './modular/assembly';
import { RAIL_LEVEL } from './track-style';
import { bedHeight } from './tracks/track3d/track3d-bed-height';
import { switchLanternPlacement } from './switch-lantern-placement';

export function liftPoint(p: Point, h: number) {
  const d = heightOffset(h);
  return { x: p.x + d.x, y: p.y + d.y };
}
export function railAnchor(g: TrackGeometry, d: number, offset = 0) {
  const { x, y } = offsetSample(g, d, offset);
  return { x, y, z: heightAt(g, d) + RAIL_LEVEL };
}
export function railPoint(g: TrackGeometry, d: number, offset = 0) {
  const p = railAnchor(g, d, offset);
  return liftPoint(p, p.z);
}
export function nearestRail(g: TrackGeometry, p: Point) {
  let h = RAIL_LEVEL + (g.profile?.[0]?.[1] ?? 0);
  let hit = nearest(g, liftPoint(p, -h));
  for (let k = 0; k < 5; k++) {
    const next = RAIL_LEVEL + heightAt(g, hit.distance);
    if (Math.abs(next - h) < 0.001) break;
    h = next;
    hit = nearest(g, liftPoint(p, -h));
  }
  return hit;
}
export function lanternBase(n: Network, sw: Switch) {
  const p = switchLanternPlacement(n, sw).ground;
  return liftPoint(p, bedHeight(n, p));
}
export function crossingPoint(n: Network, c: Network['crossings'][number]) {
  const m = c.members[0];
  return liftPoint(
    c.point,
    heightAt(n.edges[m.edgeId].geometry, m.distance) + RAIL_LEVEL,
  );
}
