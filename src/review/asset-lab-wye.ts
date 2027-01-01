import { ModelLayer } from '../rendering/model-layer';
import { placeAssembly, point, transform } from '../rendering/modular/assembly';
import { paintAssemblyParts } from '../rendering/modular/drawing';
import { tube } from '../rendering/platform-primitives';
import type { Container } from '../rendering/scene';
import { switchLanternParts } from '../rendering/switch-lantern-model';
import { BED_TOP, RAIL_LEVEL } from '../rendering/track-style';
import { sleeperParts } from '../rendering/tracks/map-sleeper-parts';
import {
  stretcherModel,
  type StretcherSide,
} from '../rendering/tracks/stretcher-model';
import {
  tongueBranchTravel,
  tongueTravel,
} from '../rendering/tracks/tongue-motion';
import { networkRailParts } from '../rendering/tracks/track3d/track3d-network';
import { turnoutEquipmentAnchors } from '../rendering/tracks/turnout-anchors';
import { junctionTongueParts } from '../rendering/tracks/turnout-junction-parts';
import { wyeStudyNetwork } from '../rendering/tracks/turnout-study-network';
import type { Network, Switch } from '../shared/types';
import type { LabView } from './asset-lab-drawing';
import type { LabPreviewState } from './asset-lab-state';

const ground = BED_TOP - RAIL_LEVEL;
export const wyePivot = point(28, 0, -ground);

function track() {
  const network = wyeStudyNetwork();
  const parts = [...sleeperParts(network), ...networkRailParts(network)];
  return { network, fixed: placeAssembly({ id: 'wye', parts }, {}) };
}
let study: ReturnType<typeof track> | undefined;

function stretcher(
  n: Network,
  sw: Switch,
  elapsed: number | null,
  side: StretcherSide,
) {
  const rod = stretcherModel(
    n,
    sw,
    [tongueBranchTravel(sw, elapsed, 0), tongueBranchTravel(sw, elapsed, 1)],
    side,
  );
  return {
    id: 'stretcher',
    origin: point(0, 0, ground),
    shapes: [
      tube(rod.a, rod.b, 0.035, 0x48433c),
      tube(rod.end, rod.driveAnchor, 0.04, 0x48433c),
    ],
  };
}

function wyeParts(preview: LabPreviewState, side: StretcherSide) {
  const { network: n, fixed } = (study ??= track());
  const sw = {
    ...n.switches[0],
    active: preview.value === 'branch' ? 'right' : 'left',
  };
  const a = turnoutEquipmentAnchors(n, sw, side);
  const parts = [
    ...junctionTongueParts(n, sw, preview.elapsed),
    stretcher(n, sw, preview.elapsed, side),
  ];
  const angle = (Math.PI / 2) * tongueTravel(sw, preview.elapsed);
  const lantern = switchLanternParts(1, angle, a.yaw, a.handSide, 'wye');
  const base = point(a.lantern.x, a.lantern.y, ground);
  return [
    ...fixed,
    ...placeAssembly({ id: 'wye', parts }, {}),
    ...lantern.map((p) => ({ ...p, position: transform(p.position, base, 0) })),
  ];
}

export function drawWyeStudy(
  root: Container,
  preview: LabPreviewState,
  angle: number,
  view: LabView,
  side: StretcherSide,
) {
  const placed = wyeParts(preview, side).map((p) => ({
    ...p,
    position: transform(
      point(p.position.x - wyePivot.x, p.position.y, p.position.z),
      point(),
      angle,
    ),
    angle: p.angle + angle,
  }));
  const layer = new ModelLayer();
  const materials = { ...view.coalMaterials, ...view.platformMaterials };
  paintAssemblyParts(layer, placed, true, materials, true, false);
  root.addChild(layer);
}
