import { networkLevel } from '../levels/catalog';
import type { WorldContext, CameraView } from './world-view-types';
import {
  point,
  transform,
  type PlacedPart,
  type Vec3,
} from './modular/assembly';
import { visibleNear } from './camera-transform';
import { placedStationPerson } from './station-people-model';
import { lifeActor } from './life-actor';
import { farmSort } from './harbour-life';
import { carriageTrips } from './carriage-routes';
import { cartParts } from './town-carriage';
import { sceneryEnabled } from './scene-mode';

type Path = [
  number,
  number,
  number,
  number,
  'lady' | 'countrywoman' | 'traveller' | 'worker',
];
const streets: Record<string, Path[]> = {
  falkenried: [
    [505, 107.8, 0.12, 42, 'lady'],
    [535, 98.5, 0.12, 25, 'worker'],
    [591, 165.4, 0.12, 39, 'traveller'],
  ],
  kleinwalde: [[129, -26.35, 0.02, 36, 'countrywoman']],
  westhafen: [
    [442, 89.45, 0.065, 36, 'worker'],
    [366, 84.45, 0.065, 45, 'traveller'],
  ],
};
export const farmAt = point(144.5, -29, 0.02);
function walk(path: Path, t: number) {
  const [x, y, z, length] = path;
  const half = length + 3,
    u = t % (2 * half),
    back = u >= half;
  const d = Math.min(length, u % half);
  const turn = Math.min(1, Math.max(0, (u % half) - length - 1));
  return {
    position: point(x + (back ? length - d : d), y, z),
    angle: Math.PI * (Number(back) + turn),
    step: d === length ? -1 : Math.floor((d * 16) / 1.26) % 16,
  };
}
function move(parts: PlacedPart[], at: Vec3, a = 0) {
  return parts.map((p) => ({
    ...p,
    position: transform(p.position, at, a),
    angle: p.angle + a,
  }));
}
function passer(ctx: WorldContext, path: Path, index: number) {
  const actor = lifeActor(ctx, true);
  return (view: CameraView, time: number, day: boolean) => {
    if (!day || view.scale < 9) return actor('');
    const t = time + index * 17;
    const { position, angle, step } = walk(path, t);
    if (!visibleNear(view, ctx.element, position, 2)) return actor('');
    return actor(String(t), () =>
      placedStationPerson(path[4], position, angle, false, 'original', step),
    );
  };
}
function farm(ctx: WorldContext) {
  const actor = lifeActor(ctx, true);
  return (view: CameraView, t: number, day: boolean) => {
    if (!visibleNear(view, ctx.element, farmAt, 5)) return actor('');
    const busy = day && view.scale >= 9 && t % 60 < 36;
    return actor(busy ? String(t) : 'idle', () =>
      move(busy ? farmSort.moving(t % 2) : farmSort.idle(), farmAt),
    );
  };
}
function coach(
  ctx: WorldContext,
  { route, z }: ReturnType<typeof carriageTrips>[number],
) {
  const actor = lifeActor(ctx, true);
  return (view: CameraView, t: number, day: boolean) => {
    if (!day || view.scale < 6) return actor('');
    const { x, y, angle } = route(t);
    if (!visibleNear(view, ctx.element, { x, y }, 5)) return actor('');
    return actor(String(t), () => move(cartParts(t), point(x, y, z), angle));
  };
}
export function createTownLife(ctx: WorldContext) {
  const id = networkLevel(ctx.network)?.id;
  if (!sceneryEnabled()) return () => false;
  const scenes = (streets[id ?? ''] ?? []).map((p, i) => passer(ctx, p, i));
  if (id === 'kleinwalde') scenes.push(farm(ctx));
  for (const trip of carriageTrips(ctx.network)) scenes.push(coach(ctx, trip));
  if (!scenes.length) return () => false;
  return (view: CameraView, time: number, reduced: boolean) => {
    const t = Math.floor(time * 12) / 12;
    const ready = id !== 'falkenried' || !!ctx.element.dataset.townBuildings;
    const day =
      ready && !reduced && t % 86400 >= 7 * 3600 && t % 86400 < 19 * 3600;
    let changed = false;
    for (const update of scenes) changed = update(view, t, day) || changed;
    return changed;
  };
}
