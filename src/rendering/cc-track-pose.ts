import { poseCache } from './pose-cache';
import type { GameState, Vehicle } from '../shared/types';
import { locate } from '../simulation/track';
import { sample } from '../simulation/geometry';
import { saxTwo, ccDimensions } from './cc-spec';
import { ccVehicleVariant } from './cc-vehicle';
export function ccTrackPose(s: GameState, v: Vehicle) {
  const variant = ccVehicleVariant(v),
    pose = bogieTrackPose(s, v, ccDimensions(variant).pivot);
  if (!saxTwo(variant)) return pose;
  return {
    ...pose,
    front: { ...pose.front, angle: pose.angle },
    rear: { ...pose.rear, angle: pose.angle },
  };
}
export function bogieTrackPose(
  s: GameState,
  v: Vehicle,
  pivot: number,
  centerOffset = 0,
): ReturnType<typeof computeBogiePose> {
  const cache = poseCache(s)?.bogies;
  const entry = cache?.get(v);
  if (entry && entry.pivot === pivot && entry.centerOffset === centerOffset)
    return entry.pose;
  const pose = computeBogiePose(s, v, pivot, centerOffset);
  cache?.set(v, { pivot, centerOffset, pose });
  return pose;
}

function computeBogiePose(
  s: GameState,
  v: Vehicle,
  pivot: number,
  centerOffset: number,
) {
  const c = s.consists.find((c) => c.vehicleIds.includes(v.id))!;
  const index = c.vehicleIds.indexOf(v.id);
  const offset = c.vehicleIds
    .slice(0, index)
    .reduce((sum, id) => sum + s.vehicles[id].length, 0);
  const center = c.head - offset - v.length / 2 + v.facing * centerOffset;
  const at = (distance: number) => {
    const p = locate(s.network, c.path, center + v.facing * distance);
    const q = sample(s.network.edges[p.edgeId].geometry, p.distance);
    return {
      ...q,
      angle: q.angle + (p.direction * v.facing < 0 ? Math.PI : 0),
    };
  };
  const { front, rear } = pivotSamples(at, pivot);
  return {
    x: (front.x + rear.x) / 2,
    y: (front.y + rear.y) / 2,
    angle: Math.atan2(front.y - rear.y, front.x - rear.x),
    front,
    rear,
  };
}

function pivotSamples(
  at: (distance: number) => { x: number; y: number; angle: number },
  pivot: number,
) {
  const front = at(pivot),
    rear = at(-pivot);
  if (
    Math.abs(Math.hypot(front.x - rear.x, front.y - rear.y) - 2 * pivot) < 1e-8
  )
    return { front, rear };
  let low = pivot,
    high = pivot * 2;
  for (let i = 0; i < 20; i++) {
    const mid = (low + high) / 2,
      a = at(mid),
      b = at(-mid);
    if (Math.hypot(a.x - b.x, a.y - b.y) < pivot * 2) low = mid;
    else high = mid;
  }
  return { front: at((low + high) / 2), rear: at(-(low + high) / 2) };
}
