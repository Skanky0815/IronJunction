import type { Network, Point } from '../shared/types';
import { loadingSection } from '../simulation/loading-siding';
import { findQuarrySite } from '../simulation/quarry-site';
import { memoByNetwork } from './tracks/track3d/track3d-network-memo';
import { point, transform } from './modular/assembly';
import { liftPoint } from './track-projection';

export const boardCraneMast = point(-3.1, 2.95);
export const boardCraneSite = memoByNetwork((n: Network) => {
  if (!n.edges.saw || !loadingSection('saw', n)?.boardCrane) return null;
  return findQuarrySite(n, 'saw') ?? null;
});
export function boardCraneAt(n: Network, p: Point) {
  const site = boardCraneSite(n);
  if (!site) return;
  const mast = transform(boardCraneMast, site, site.angle + Math.PI);
  for (let h = 0; h <= 4.85; h += 0.3) {
    const projected = liftPoint(mast, mast.z + h);
    if (Math.hypot(projected.x - p.x, projected.y - p.y) < 0.6)
      return { edgeId: site.edgeId, industry: { name: 'Holzkran' } };
  }
}
