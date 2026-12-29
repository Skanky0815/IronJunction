import {
  BRIDGE_HALF,
  EAST_ARCH,
  WEST_TRUSS,
} from '../../levels/westhafen/landmarks';
import { Y } from '../../levels/westhafen/layout';
import type { LineStop } from '../../rendering/line-motion';
import type { GameState, Point } from '../../shared/types';
import type { vehiclePoses } from '../../simulation/track';
import type { Closing } from './crossing-closing';
import { axlesOf } from './rolling-axles';

type Pose = ReturnType<typeof vehiclePoses>[number];
export type LineCue = {
  key: string;
  name: LineStop['name'] | 'steel' | 'gate';
  at: Point;
  loop: boolean;
  offset: number;
  strength: number;
};

function onSteel(s: GameState, p: Pose) {
  if (p.offstage || Math.min(Math.abs(p.y - Y.p1), Math.abs(p.y - Y.p2)) > 0.1)
    return;
  const bridge = p.x < 0 ? WEST_TRUSS : EAST_ARCH;
  if (!['p1wk', 'p2wk', 'p1o2', 'p2o4'].includes(p.edgeId)) return;
  const dx = p.x - bridge.x;
  const vehicle = s.vehicles[p.id];
  if (Math.abs(dx) > BRIDGE_HALF + vehicle.length / 2) return;
  const direction = Math.cos(p.angle) * vehicle.facing;
  const axle = axlesOf(vehicle).find(
    (x) => Math.abs(dx + x * direction) <= BRIDGE_HALF,
  );
  if (axle !== undefined) return { x: p.x + axle * direction, y: p.y };
}

export function bridgeCues(s: GameState, poses: Pose[]) {
  const cues = new Map<string, LineCue>();
  if (s.levelId !== 'westhafen') return [];
  for (const pose of poses) {
    if (cues.has(pose.consistId)) continue;
    const at = onSteel(s, pose);
    if (!at) continue;
    const train = s.consists.find((c) => c.id === pose.consistId);
    if (!train || train.speed <= 0) continue;
    cues.set(train.id, {
      key: 'steel:' + train.id,
      name: 'steel',
      at,
      loop: true,
      offset: 0,
      strength: Math.min(1, train.speed / 9),
    });
  }
  return [...cues.values()];
}

let serial = 0;
export function lineCues(
  s: GameState,
  poses: Pose[],
  moving: Closing[],
  stops: LineStop[],
) {
  const cues = bridgeCues(s, poses);
  for (const { id, at } of moving)
    cues.push({
      key: 'gate:' + id,
      name: 'gate',
      at,
      loop: true,
      offset: 0,
      strength: 1,
    });
  for (const stop of stops)
    cues.push({
      ...stop,
      key: stop.name + ':' + serial++,
      loop: false,
      offset: 0,
      strength: 1,
    });
  return cues;
}
