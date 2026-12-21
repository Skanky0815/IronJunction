import type { Network } from '../shared/types';
import { insideOutline } from '../simulation/track-height';
import { networkLevel } from './catalog';
export function stationTerrace(n: Network) {
  const terrace = networkLevel(n)?.map.terrain.terrace;
  const anchor = terrace && n.nodes[terrace.anchor]?.point;
  return (
    anchor && n.levels?.find((level) => insideOutline(level.outline, anchor))
  );
}
