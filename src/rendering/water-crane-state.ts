import { nearestWaterAnchor } from './vehicle-service-anchors';
import type { GameState, Network, Point } from '../shared/types';
import { sample } from '../simulation/geometry';
import { vehiclePoses } from '../simulation/track';
import { SERVICE_DURATION } from '../simulation/service';
import { point } from './modular/assembly';
import type { Vec3 } from './modular/assembly';
import { CRANE_REACH } from './water-crane-model';

export type CraneSite = {
  id: 'platform' | 'depot';
  edgeId: string;
  ground: Point;
  restAngle: number;
};
export type CraneSwingDirection = 'auto' | 'left' | 'right';
export type CraneFrame = {
  trackAngle?: number;
  phase: 'rest' | 'swing' | 'fill' | 'return' | 'unreachable';
  angle: number;
  engagement: number;
  target: Vec3 | null;
  water: boolean;
};
const smooth = (t: number) => {
  const u = Math.max(0, Math.min(1, t));
  return u * u * (3 - 2 * u);
};
export function craneSites(network: Network): CraneSite[] {
  const locations: [CraneSite['id'], string, number][] = [
    ['platform', 'g1', 300],
    ['depot', 'depot', network.edges.depot.geometry.length - 24.3],
  ];
  return locations.map(([id, edge, distance]) => {
    const p = sample(network.edges[edge].geometry, distance);
    return {
      id,
      edgeId: edge,
      restAngle: p.angle,
      ground: {
        x: p.x + Math.sin(p.angle) * 3.8,
        y: p.y - Math.cos(p.angle) * 3.8,
      },
    };
  });
}

export function craneTimeline(
  remaining: number,
  rest: number,
  target: Vec3,
  direction: CraneSwingDirection = 'auto',
): CraneFrame {
  const elapsed = Math.max(0, SERVICE_DURATION.water - remaining);
  const phase = elapsed < 3 ? 'swing' : remaining > 5 ? 'fill' : 'return';
  const engagement =
    phase === 'swing'
      ? smooth(elapsed / 3)
      : phase === 'return'
        ? smooth(remaining / 5)
        : 1;
  const aim = Math.atan2(target.y, target.x);
  const delta = craneSweep(rest, aim, direction);
  return {
    phase,
    angle: rest + delta * engagement,
    engagement,
    target,
    water: phase === 'fill',
  };
}

export function craneSweep(
  rest: number,
  aim: number,
  direction: CraneSwingDirection = 'auto',
) {
  const delta = Math.atan2(Math.sin(aim - rest), Math.cos(aim - rest));
  if (Math.abs(delta) < 1e-9) return 0;
  if (direction === 'left' && delta > 0) return delta - Math.PI * 2;
  if (direction === 'right' && delta < 0) return delta + Math.PI * 2;
  return delta;
}
export function craneLanternAspect(
  angle: number,
  trackAngle = 0,
): 'white' | 'red' {
  return Math.abs(Math.sin(angle - trackAngle)) < 1e-4 ? 'white' : 'red';
}

function fillingTarget(s: GameState, site: CraneSite) {
  const poses = vehiclePoses(s);
  for (const c of s.consists) {
    if (c.offstage || c.service?.kind !== 'water' || c.speed !== 0) continue;
    const id = c.vehicleIds.find((id) => s.vehicles[id].kind === 'locomotive');
    const pose = poses.find((p) => p.id === id);
    if (
      !id ||
      !pose ||
      pose.edgeId !== site.edgeId ||
      s.vehicles[id].model !== 'Preußische T 3'
    )
      continue;
    return {
      remaining: c.service.remaining,
      target: t3WaterTarget(pose, site.ground),
    };
  }
  return null;
}

export function t3WaterTarget(
  pose: Pick<ReturnType<typeof vehiclePoses>[number], 'x' | 'y' | 'angle'>,
  ground: Point,
) {
  const anchor = nearestWaterAnchor('Preußische T 3', pose, ground)!;
  return point(
    anchor.position.x - ground.x,
    anchor.position.y - ground.y,
    anchor.position.z,
  );
}

export function craneFrame(s: GameState, site: CraneSite): CraneFrame {
  const active = fillingTarget(s, site);
  const rest: CraneFrame = {
    phase: 'rest',
    trackAngle: site.restAngle,
    angle: site.restAngle,
    engagement: 0,
    target: null,
    water: false,
  };
  if (!active) return rest;
  const radius = Math.hypot(active.target.x, active.target.y);
  if (Math.abs(radius - CRANE_REACH) > 0.6)
    return { ...rest, phase: 'unreachable' };
  return {
    ...craneTimeline(active.remaining, site.restAngle, active.target),
    trackAngle: site.restAngle,
  };
}
