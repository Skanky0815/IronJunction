import type { VegetationSite } from './vegetation-layout';
import { vegetationYaw } from './vegetation-model';

export const castsOwnShadow = (site: VegetationSite) =>
  site.kind !== 'forest' && !site.woodland;

export function splitShadowTrees(trees: VegetationSite[]) {
  const single: VegetationSite[] = [],
    woodland: VegetationSite[] = [];
  for (const tree of trees)
    (castsOwnShadow(tree) ? single : woodland).push(tree);
  return { single, woodland };
}

export const CANOPY_STRIDE = 4;

export function canopySites(sites: VegetationSite[]) {
  const forests = sites.filter((site) => site.kind === 'forest'),
    data = new Float32Array(forests.length * CANOPY_STRIDE);
  forests.forEach((site, i) =>
    data.set(
      [site.x, site.y, site.scale, vegetationYaw('forest', site.pose)],
      i * CANOPY_STRIDE,
    ),
  );
  return data;
}
