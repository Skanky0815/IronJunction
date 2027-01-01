import { ramp } from './gravel-haul';
import { reachingPose } from './gang-poses';
import { elbow } from './loading-posture';
import { point, transform, type PlacedPart } from './modular/assembly';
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
const stand = [prop('bench', 0, 0, 0, bench(1.76))];
const piece = box(-0.125, -0.15, 0, 0.25, 0.3, 0.078, 0xb36a45);
const base = point(0, 0.61 * Math.cos(0.59));
function mason(t: number) {
  const phase = t % 4;
  const count = Math.floor(t / 4);
  const reach = ramp((phase - 0.65) / 1.35) - ramp((phase - 2.65) / 1.35);
  const turn = -Math.PI / 2 + (reach - 0.5) * 1.18;
  const lift = ramp(phase / 0.65) - ramp((phase - 2) / 0.65);
  const grab =
    0.85 + (3 - count + (2 * count - 3) * reach) * 0.08 + 0.18 * lift;
  const pose = reachingPose();
  for (const i of [0, 1] as const) {
    pose.hands[i] = point(0.61, i ? 0.158 : -0.158, grab);
    pose.elbows[i] = elbow(pose, i ? 1 : -1, pose.hands[i]);
  }
  return { turn, grab, pose };
}
function stack(t: number) {
  const { turn, grab, pose } = mason(t);
  const held = transform(point(0.61, 0, grab - 0.04), base, turn);
  const at = Math.floor(t / 4);
  const side = 0.61 * Math.sin(0.59);
  const result = [...stand, ...placedPersonnel('brakeman', base, turn, pose)];
  for (let i = 0; i < 4; i++) {
    if (i === at && t % 4 < 2.65)
      result.push({
        ...prop('brick', held.x, held.y, held.z, [piece]),
        angle: turn,
      });
    else {
      const right = i <= at;
      result.push({
        ...prop(
          'stack' + i,
          right ? side : -side,
          0,
          0.81 + (right ? i : 3 - i) * 0.08,
          [piece],
        ),
        angle: -Math.PI / 2 + (right ? 0.59 : -0.59),
      });
    }
  }
  return result;
}
export const bricks = {
  key: 'ziegel',
  center: point(),
  radius: 4,
  period: 32,
  idle: () => stand,
  moving: (t: number) => stack(Math.min(15.999, 16 - Math.abs(t - 16))),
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
