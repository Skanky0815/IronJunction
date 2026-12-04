import { turnoutTrackAnchors } from './turnout-track-anchors';
import type { Network, Switch } from '../../shared/types';
import { outward } from '../../simulation/trackwork';
import { point, transform } from '../modular/assembly';
import { stretcherModel } from './stretcher-model';
import type { StretcherSide } from './stretcher-model';

export function turnoutDriveSide(n: Network, sw: Switch): StretcherSide {
  const angle = outward(n.edges[sw.branches[0]], sw.nodeId, 0).angle;
  return Math.cos(angle) >= 0 ? 'left' : 'right';
}

export function turnoutEquipmentAnchors(
  n: Network,
  sw: Switch,
  side = turnoutDriveSide(n, sw),
) {
  const toe = outward(n.edges[sw.branches[0]], sw.nodeId, 0);
  const a = stretcherModel(n, sw, 0, side).driveAnchor;
  const b = stretcherModel(n, sw, 1, side).driveAnchor;
  const drive = point((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
  const yaw = toe.angle + Math.PI / 2;
  const mechanical = transform(point(0, -0.18), point(), yaw);
  const lantern = point(drive.x - mechanical.x, drive.y - mechanical.y);
  const handSide = side === 'left' ? (-1 as const) : (1 as const);
  return {
    track: turnoutTrackAnchors(n, sw),
    toe: point(toe.x, toe.y),
    drive,
    lantern,
    handLever: transform(point(handSide * 0.6), lantern, yaw),
    yaw,
    handSide,
    side,
  };
}
