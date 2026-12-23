import type { GameState, Point, TrackPosition } from '../shared/types';
import { locate } from '../simulation/track';
import { heightAt } from '../simulation/track-height';
import { vehiclePartPoses } from '../simulation/vehicle-part-poses';
import { poseCache } from './pose-cache';

type Centre = TrackPosition & {
  id: string;
  start: number;
  front?: Point;
  rear?: Point;
};
export type Inclination = { trackHeight?: number; pitch?: number };

function supportHeight(s: GameState, p: Centre, offset: number) {
  const g = s.network.edges[p.edgeId].geometry;
  const d = p.distance + p.direction * offset;
  if (d >= 0 && d <= g.length) return heightAt(g, d);
  const c = s.consists.find((c) => c.vehicleIds.includes(p.id))!;
  const center =
    p.start + (p.direction === 1 ? p.distance : g.length - p.distance);
  const pos = locate(s.network, c.path, center + offset);
  return heightAt(s.network.edges[pos.edgeId].geometry, pos.distance);
}

export function vehicleGrade(s: GameState, p: Centre, length: number) {
  const g = s.network.edges[p.edgeId].geometry;
  const half =
    p.front && p.rear
      ? Math.hypot(p.front.x - p.rear.x, p.front.y - p.rear.y) / 2
      : length / 3;
  if (
    !half ||
    ((g.profile?.length ?? 0) < 2 &&
      p.distance >= half &&
      p.distance + half <= g.length)
  )
    return { trackHeight: heightAt(g, p.distance), pitch: 0 };
  const offset = half * s.vehicles[p.id].facing;
  const front = supportHeight(s, p, offset),
    rear = supportHeight(s, p, -offset);
  return {
    trackHeight: (front + rear) / 2,
    pitch: Math.atan2(front - rear, 2 * half),
  };
}

function parts(s: GameState, id: string) {
  return vehiclePartPoses(s, id).map((p) => ({
    ...p,
    ...vehicleGrade(s, p, p.length),
  }));
}

export function renderPartPoses(
  s: GameState,
  id: string,
): ReturnType<typeof parts> {
  const cache = poseCache(s)?.parts;
  const current = cache?.get(id);
  if (current) return current;
  const result = parts(s, id);
  cache?.set(id, result);
  return result;
}

export function incline(pose: Inclination, x: number, z: number) {
  const c = Math.cos(pose.pitch ?? 0),
    s = Math.sin(pose.pitch ?? 0);
  return { x: x * c - z * s, z: x * s + z * c + (pose.trackHeight ?? 0) };
}
