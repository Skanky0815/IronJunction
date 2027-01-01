import { siteIndustry } from '../simulation/industries';
import { findQuarrySite, quarrySite } from '../simulation/quarry-site';
import type { Network, Point } from '../shared/types';
import { levelObjects } from './object-placement';
import { memoByNetwork } from './tracks/track3d/track3d-network-memo';
import { liftPoint } from './track-projection';

export const quarryPlacement = quarrySite;
export const quarryPlants = memoByNetwork((n: Network) =>
  levelObjects(n).flatMap((obj) => {
    if (obj.kind !== 'quarry') return [];
    const site = findQuarrySite(n, obj.tracks[0]);
    if (!site) return [];
    const industry = siteIndustry(site.edgeId, n);
    if (industry?.loadingFacility?.handling !== 'quarry') return [];
    return [{ ...site, industry, building: obj.building }];
  }),
);
export type QuarryPlant = ReturnType<typeof quarryPlants>[number];
export function quarryBuilding(n: Network, building?: string) {
  const plants = quarryPlants(n).filter(
    (p) => building === undefined || p.building === building,
  );
  return plants.length === 1 ? plants[0] : undefined;
}
export function quarryIndustry(n: Network, building?: string) {
  return quarryBuilding(n, building)?.industry;
}
export function quarryAt(n: Network, p: Point) {
  return quarryPlants(n).find((site) => {
    const origin = liftPoint(site, site.z);
    const dx = p.x - origin.x,
      dy = p.y - origin.y;
    const x = dx * Math.cos(site.angle) + dy * Math.sin(site.angle);
    const y = -dx * Math.sin(site.angle) + dy * Math.cos(site.angle);
    return (
      (x >= -31 && x <= 31.5 && y >= -19.5 && y <= -4) ||
      (x >= -10 && x <= 10 && y >= -4 && y <= 3.5)
    );
  });
}
export function containsQuarry(n: Network, p: Point) {
  return !!quarryAt(n, p);
}
