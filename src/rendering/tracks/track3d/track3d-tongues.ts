import type { ModelLayer } from '../../model-layer';
import type { Network } from '../../../shared/types';
import type { MaterialPalette } from '../../coal-materials';
import { placeAssembly, point } from '../../modular/assembly';
import { paintAssemblyParts } from '../../modular/drawing';
import { tongueModel } from '../tongue-model';
import { tongueBranchTravel } from '../tongue-motion';
import { turnoutJunction } from '../turnout-junction';
import { junctionTongueParts } from '../turnout-junction-parts';
import { polygonPrism } from './track3d-prism';
import { RAIL_COLORS, RAIL_PROFILE } from './track3d-profile';

export function paintTongues3d(
  g: ModelLayer,
  n: Network,
  elapsed: number | null,
  materials: MaterialPalette,
  highlighted = false,
) {
  const colors = tongueColors(highlighted);
  const parts = n.switches.flatMap((sw) =>
    turnoutJunction(n, sw)
      ? junctionTongueParts(n, sw, elapsed, colors)
      : legacyTongues(n, sw, elapsed, colors),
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

function legacyTongues(
  n: Network,
  sw: Network['switches'][number],
  elapsed: number | null,
  colors: ReturnType<typeof tongueColors>,
) {
  return [0, 1].map((branch) => ({
    id: `tongue:${sw.id}:${branch}`,
    origin: point(),
    shapes: polygonPrism(
      tongueModel(n, sw, branch, tongueBranchTravel(sw, elapsed, branch)).head,
      colors,
      RAIL_PROFILE.height - RAIL_PROFILE.footDepth,
    ),
  }));
}

const tongueColors = (highlighted: boolean) => ({
  top: highlighted ? 0xe1d6a5 : RAIL_COLORS.head,
  side: RAIL_COLORS.web,
  material: 'platformIron' as const,
});
