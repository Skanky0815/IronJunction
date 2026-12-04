import type { Network } from '../../shared/types';
import type { MaterialPalette } from '../coal-materials';
import { createSwitchLantern } from '../switch-lantern-drawing';
import { point, project, transform } from '../modular/assembly';
import type { Vec3 } from '../modular/assembly';
import { mechanicalDriveLanternAnchor } from './mechanical-drive-model';
import { turnoutEquipmentAnchors } from './turnout-anchors';
import { tongueTravel } from './tongue-motion';
import type { StretcherSide } from './stretcher-model';

export function createStudyLantern(
  n: Network,
  view: {
    pivot: Vec3;
    yaw: number;
    side: StretcherSide;
    elapsed: number | null;
  },
  materials: MaterialPalette,
) {
  const sw = n.switches[0];
  const side = n.turnouts[0].side;
  const anchor = mechanicalDriveLanternAnchor(n, sw, view.side);
  const yaw = turnoutEquipmentAnchors(n, sw, view.side).yaw + view.yaw;
  const lantern = createSwitchLantern(side, yaw, materials);
  lantern.paint(((side * Math.PI) / 2) * tongueTravel(sw, view.elapsed));
  const at = project(
    transform(
      point(anchor.x - view.pivot.x, anchor.y - view.pivot.y, anchor.z),
      point(),
      view.yaw,
    ),
  );
  lantern.root.position.set(at.x, at.y);
  lantern.root.label = 'turnout-study:lantern';
  return lantern.root;
}
