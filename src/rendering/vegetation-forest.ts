import { forestLayout } from './tree-study-forest';
import { vegetationFootprint } from './vegetation-layout';
import type { VegetationSite } from './vegetation-layout';
import { vegetationYaw } from './vegetation-model';
import { MODEL_SPECIES } from './trees/model-species';

const QUARTER = Math.PI / 2;
const POSE_OFFSET = 0.19;

const poseOf = (yaw: number) =>
  (((Math.round((yaw - POSE_OFFSET) / QUARTER) % 4) + 4) % 4) as number;

function members(site: VegetationSite, modelled: boolean): VegetationSite[] {
  return forestLayout(vegetationYaw('forest', site.pose)).map((m) => {
    const kind = m.autumn ? 'oak-autumn' : m.kind,
      x = site.x + m.x * site.scale,
      y = site.y + m.y * site.scale,
      scale = site.scale * m.size;
    return {
      kind,
      x,
      y,
      scale,
      pose: poseOf(m.yaw),
      bounds: vegetationFootprint(kind, x, y, scale),
      woodland: true,
      ...(modelled && MODEL_SPECIES.includes(kind) && { modelled: true }),
    };
  });
}

export function expandForests(sites: VegetationSite[], modelled = false) {
  return sites.flatMap((s) =>
    s.kind === 'forest' ? members(s, modelled) : [s],
  );
}
