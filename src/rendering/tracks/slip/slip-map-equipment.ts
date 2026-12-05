import type { Network, Point, Switch } from '../../../shared/types';
import { point } from '../../modular/assembly';
import type { Vec3 } from '../../modular/assembly';
import { driveParts } from '../mechanical-drive-model';
import { TONGUE_DURATION } from '../tongue-motion';
import type { StretcherSide } from '../stretcher-model';
import { slipEquipment } from './slip-equipment';
import { tongueClosed } from './slip-profiles';
import { slipRods } from './slip-rods';
import { tongueOutline } from './slip-tongues';
import type { RouteId } from './slip-routes';
import {
  slipOfSwitch,
  slipRoute,
  slipToWorld,
  slipYaw,
} from './slip-map-frame';
import type { MapSlip } from './slip-map-frame';

type State = { m: MapSlip; index: number; target: RouteId; other: RouteId };

function state(n: Network, sw: Switch): State {
  const m = slipOfSwitch(n, sw.id)!,
    index = sw.id === m.s1.id ? 0 : 1,
    target = slipRoute(m, sw),
    straight: RouteId = index === 0 ? 'A' : 'B';
  return { m, index, target, other: target === 'C1' ? straight : 'C1' };
}

const progress = (elapsed: number | null) =>
  elapsed === null ? 1 : Math.max(0, Math.min(1, elapsed / TONGUE_DURATION));

const mix = (a: Point, b: Point, t: number) => ({
  x: a.x + (b.x - a.x) * t,
  y: a.y + (b.y - a.y) * t,
});

export function slipTongueOutlines(
  n: Network,
  sw: Switch,
  elapsed: number | null,
) {
  const s = state(n, sw),
    t = progress(elapsed),
    id = s.m.model.switches[s.index].id;
  return {
    slip: s.m,
    outlines: s.m.model.tongues
      .filter((x) => x.switchId === id)
      .map((tongue) => {
        const to = tongueOutline(tongue, tongueClosed(tongue, s.target)),
          from = tongueOutline(tongue, tongueClosed(tongue, s.other));
        return to.map((p, i) => mix(from[i], p, t));
      }),
  };
}

export function slipRodSegments(
  n: Network,
  sw: Switch,
  elapsed: number | null,
) {
  const s = state(n, sw),
    t = progress(elapsed),
    to = slipRods(s.m.model, s.target).slice(s.index * 2, s.index * 2 + 2),
    from = slipRods(s.m.model, s.other).slice(s.index * 2, s.index * 2 + 2);
  return to.map((rod, i) => ({
    from: slipToWorld(s.m, mix(from[i].from, rod.from, t)),
    to: slipToWorld(s.m, mix(from[i].to, rod.to, t)),
    drive: rod.drive,
  }));
}

function driveFrame(s: State) {
  const e = slipEquipment(s.m.model, s.target)[s.index],
    travel = e.drive.yaw - (e.drive.side === 'left' ? Math.PI : 0),
    flip = s.m.mirror < 0,
    side: StretcherSide = (e.drive.side === 'left') !== flip ? 'left' : 'right',
    at = slipToWorld(s.m, e.drive.origin);
  return {
    origin: point(at.x, at.y, e.drive.origin.z),
    yaw: slipYaw(s.m, travel) + (side === 'left' ? Math.PI : 0),
    side,
  };
}

function connection(
  s: State,
  route: RouteId,
  frame: ReturnType<typeof driveFrame>,
) {
  const anchor = slipToWorld(
      s.m,
      slipEquipment(s.m.model, route)[s.index].stretcher.driveAnchor,
    ),
    dx = anchor.x - frame.origin.x,
    dy = anchor.y - frame.origin.y,
    c = Math.cos(frame.yaw),
    k = Math.sin(frame.yaw);
  return { x: dx * c + dy * k, y: -dx * k + dy * c };
}

export function slipDriveModel(n: Network, sw: Switch, elapsed: number | null) {
  const s = state(n, sw),
    frame = driveFrame(s),
    joint = mix(
      connection(s, s.other, frame),
      connection(s, s.target, frame),
      progress(elapsed),
    ),
    rod: Vec3 = point(joint.x, joint.y, 0);
  return {
    ...frame,
    connection: rod,
    anchors: {
      rod,
      wireIn: point(0.38, 0.3, 0.08),
      wireOut: point(0.38, 0.4, 0.14),
    },
    parts: driveParts(rod, false),
  };
}

export function slipLanternPlacement(n: Network, sw: Switch) {
  const s = state(n, sw),
    lantern = slipEquipment(s.m.model, s.target)[s.index].lantern,
    ground = slipToWorld(s.m, lantern.point);
  return {
    ground,
    yaw: slipYaw(s.m, lantern.yaw),
    side: (lantern.side * s.m.mirror) as 1 | -1,
    handSide: (lantern.side * s.m.mirror) as 1 | -1,
    branch: sw.active === sw.branches[1],
    slip: true,
  };
}
