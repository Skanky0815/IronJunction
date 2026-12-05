import type { Graphics } from 'pixi.js';
import type { Network } from '../../../shared/types';
import type { MaterialPalette } from '../../coal-materials';
import { placeAssembly, point } from '../../modular/assembly';
import { paintAssemblyParts } from '../../modular/drawing';
import { tongueModel } from '../tongue-model';
import { tongueBranchTravel } from '../tongue-motion';
import { polygonPrism } from './track3d-prism';
import { RAIL_COLORS, RAIL_PROFILE } from './track3d-profile';

export function paintTongues3d(
  g: Graphics,
  n: Network,
  elapsed: number | null,
  materials: MaterialPalette,
  highlighted = false,
) {
  const colors = tongueColors(highlighted);
  const parts = n.switches.flatMap((sw) =>
    [0, 1].map((branch) => ({
      id: `tongue:${sw.id}:${branch}`,
      origin: point(),
      shapes: polygonPrism(
        tongueModel(n, sw, branch, tongueBranchTravel(sw, elapsed, branch))
          .head,
        colors,
        RAIL_PROFILE.height - RAIL_PROFILE.footDepth,
      ),
    })),
  );
  paintAssemblyParts(
    g,
    placeAssembly({ id: 'tongues-3d', parts }, {}),
    true,
    materials,
    true,
    false,
  );
}

const tongueColors = (highlighted: boolean) => ({
  top: highlighted ? 0xe1d6a5 : RAIL_COLORS.head,
  side: RAIL_COLORS.web,
  material: 'platformIron' as const,
});
