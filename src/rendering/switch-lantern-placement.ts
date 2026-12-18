import { bedHeight } from './tracks/track3d/track3d-bed-height';
import { mechanicalDriveLanternAnchor } from './tracks/mechanical-drive-model';
import type { Network, Switch } from '../shared/types';
import { turnoutEquipmentAnchors } from './tracks/turnout-anchors';
import { project, point } from './modular/assembly';
import { slipOfSwitch } from './tracks/slip/slip-map-frame';
import { slipLanternPlacement } from './tracks/slip/slip-map-equipment';

export function switchLanternPlacement(n: Network, sw: Switch) {
  if (slipOfSwitch(n, sw.id)) return slipLanternPlacement(n, sw);
  const anchors = turnoutEquipmentAnchors(n, sw);
  const ground = sw.hand
    ? anchors.lantern
    : mechanicalDriveLanternAnchor(n, sw, anchors.side);
  return {
    ground: { x: ground.x, y: ground.y },
    yaw: anchors.yaw,
    side: n.turnouts.find((t) => t.switchId === sw.id)!.side,
    handSide: anchors.handSide,
    branch: sw.active === sw.branches[1],
    slip: false,
  };
}

export function switchLanternHead(n: Network, sw: Switch) {
  const p = switchLanternPlacement(n, sw);
  const head = project(point(0, 0, 0.42 + bedHeight(n, p.ground)));
  return { x: p.ground.x + head.x, y: p.ground.y + head.y };
}
