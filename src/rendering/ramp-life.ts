import { freightBarrow } from './gravel-life';
import { haul, ramp } from './gravel-haul';
import { reachingPose, restingPose } from './gang-poses';
import { elbow } from './loading-posture';
import {
  point,
  transform,
  type PlacedPart,
  type Vec3,
} from './modular/assembly';
import { placedPersonnel } from './personnel-model';
import { box } from './platform-primitives';
import { coalYard } from './coal-yard-life';

import { bench } from './fish-life';

function prop(
  id: string,
  x: number,
  y: number,
  z: number,
  shapes: PlacedPart['shapes'],
): PlacedPart {
  return {
    id: 'masonry:' + id,
    position: point(x, y, z),
    angle: 0,
    origin: point(),
    shapes,
  };
}
const far = point(4.8, 0);
const tables = [point(-0.9, 0), point(4.8, 1.03)];
const stand = tables.map((p, i) => prop('bench' + i, p.x, p.y, 0, bench(0.7)));
const piece = box(-0.125, -0.15, 0, 0.25, 0.3, 0.078, 0xb36a45, 'hutBrick');
function worker(at: Vec3, turn: number, z: number, id: number) {
  const pose = z === 0 ? restingPose() : reachingPose();
  if (z !== 0) {
    const bend = ramp((0.93 - z) / 0.42);
    pose.hip = point(0, 0, 0.87 - 0.18 * bend);
    pose.shoulder = point(0.14 + 0.18 * bend, 0, 1.35 - 0.31 * bend);
    pose.head = point(0.23 + 0.2 * bend, 0, 1.6 - 0.37 * bend);
    for (const i of [0, 1] as const) {
      pose.hands[i] = point(0.58, i ? 0.158 : -0.158, z);
      pose.elbows[i] = elbow(pose, i ? 1 : -1, pose.hands[i]);
    }
  }
  return placedPersonnel('brakeman', at, turn, pose).map((p) => ({
    ...p,
    id: 'mason' + id + p.id,
  }));
}
function transfer(id: number, time: number) {
  const t = Math.max(0, Math.min(15.999, time));
  const phase = t % 4,
    count = Math.floor(t / 4);
  const turn = ramp((phase - 0.7) / 1.3);
  const u = turn - ramp((phase - 2.7) / 1.3);
  const lift = ramp(phase / 0.7) - ramp((phase - 2) / 0.7);
  const pickup = (id ? 0.81 : 0.45) + (3 - count) * 0.08;
  const drop = (id ? 0.45 : 0.81) + count * 0.08;
  const z = (pickup + (drop - pickup) * u) * (1 - lift) + 1.16 * lift;
  const base = id ? point(far.x, 0.515) : point(-0.45, 0.366);
  const angle = id ? Math.PI * (0.5 - u) : -Math.PI / 2 + 0.888 * (1 - 2 * u);
  const holding = time >= 0 && time < 16 && phase < 2.7;
  const parts = worker(base, angle, time < 0 || time >= 16 ? 0 : z + 0.04, id);
  if (holding)
    parts.push({
      ...prop('held', 0, 0, 0, [piece]),
      position: transform(point(0.58, 0, z), base, angle),
      angle,
    });
  return {
    parts,
    count: time < 0 ? 0 : count + Number(phase >= 2.7),
    taken: time < 0 ? 0 : count + 1,
  };
}
function pile(at: Vec3, total: number, h: number, id: string) {
  return Array.from({ length: total }, (_, i) =>
    prop(id + i, at.x, at.y, h + 0.08 * i, [piece]),
  );
}
function delivery(time: number) {
  const t = Math.min(47.999, 48 - Math.abs(48 - time));
  const a = transfer(0, t),
    b = transfer(1, t - 24);
  const u = Math.min(8, Math.max(0, t < 24 ? t - 16 : 48 - t));
  const phase = Math.min(6, Math.max(0, u - 1));
  const m = t < 24 ? 37 + phase : 27 - phase;
  const { distance } = haul(m);
  const lift = ramp(u) * ramp(8 - u);
  const at = point(far.x - distance, 0);
  const load = t < 24 ? 4 - a.taken : b.count;
  return [
    ...stand,
    ...a.parts,
    ...b.parts,
    ...freightBarrow(m, at, lift),
    ...pile(tables[0], a.count, 0.81, 'out'),
    ...pile(tables[1], 4 - b.taken, 0.81, 'in'),
    ...pile(at, load, 0.45 + 0.085 * lift, 'cart'),
  ];
}
export const bricks = {
  key: 'ziegel',
  center: point(2.4, 0),
  radius: 6,
  period: 96,
  idle: () => stand,
  moving: delivery,
};
const yard = prop('yard', coalYard.center.x - 2, coalYard.center.y, 0, [
  box(-7, -1.98, -0.02, 14, 4.05, 0.037, 0x897a68, 'paving'),
]);
export const street = {
  ...coalYard,
  key: 'ladestrasse',
  center: coalYard.center,
  idle: () => [yard, ...coalYard.idle()],
  moving: (t: number, level: number) => [yard, ...coalYard.moving(t, level)],
};
