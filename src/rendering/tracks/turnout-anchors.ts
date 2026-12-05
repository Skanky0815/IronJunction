import { networkMemo, switchGeometryKey } from './track3d/track3d-network-memo';
import { sample } from '../../simulation/geometry';
import { turnoutTrackAnchors } from './turnout-track-anchors';
import type { Network, Switch } from '../../shared/types';
import { outward } from '../../simulation/trackwork';
import { point, transform } from '../modular/assembly';
import { stretcherModel } from './stretcher-model';
import type { StretcherSide } from './stretcher-model';

const DRIVE_CLEARANCE = 2.6;

function clearanceAt(n: Network, sw: Switch, side: StretcherSide) {
  const p = stretcherModel(n, sw, 0, side).driveAnchor,
    own = new Set([sw.stem, ...sw.branches]);
  let best = Infinity;
  for (const e of Object.values(n.edges)) {
    if (own.has(e.id)) continue;
    const g = e.geometry;
    for (let d = 0; d <= g.length; d += 1) {
      const q = sample(g, d);
      best = Math.min(best, Math.hypot(q.x - p.x, q.y - p.y));
    }
  }
  return best;
}

function chooseSide(n: Network, sw: Switch): StretcherSide {
  const angle = outward(n.edges[sw.branches[0]], sw.nodeId, 0).angle,
    preferred: StretcherSide = Math.cos(angle) >= 0 ? 'left' : 'right',
    other: StretcherSide = preferred === 'left' ? 'right' : 'left',
    near = clearanceAt(n, sw, preferred);
  return near >= DRIVE_CLEARANCE || near >= clearanceAt(n, sw, other)
    ? preferred
    : other;
}

const sides = networkMemo(() => new Map<string, StretcherSide>());

export function turnoutDriveSide(n: Network, sw: Switch): StretcherSide {
  const known = sides(n),
    key = switchGeometryKey(n, sw);
  if (!known.has(key)) known.set(key, chooseSide(n, sw));
  return known.get(key)!;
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
