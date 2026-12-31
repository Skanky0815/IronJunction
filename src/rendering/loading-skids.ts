import { elbow, jacket } from './loading-posture';
import { point, type Vec3 } from './modular/assembly';
import { placedPersonnel } from './personnel-model';
import { brakemanPose } from './personnel-poses';
import { surface } from './platform-primitives';

export function plank(x: number, rise: number, start: number, end: number) {
  const at = (d: number, y: number, depth: number) =>
    point(x + d, y, (rise * (end - y)) / (end - start) - depth);
  const corners = (depth: number) => [
    at(-0.08, start, depth),
    at(0.08, start, depth),
    at(0.08, end, depth),
    at(-0.08, end, depth),
  ];
  const top = corners(0),
    bottom = corners(0.075);
  return [
    surface(top, 0xb0834d, 'timber'),
    surface(bottom, 0x684525, 'timber'),
    ...top.map((p, i) => {
      const j = (i + 1) % 4;
      return surface([p, top[j], bottom[j], bottom[i]], 0x895f36, 'timber');
    }),
  ];
}

export function guide(
  at: Vec3,
  height: number,
  stride: number,
  halfGrip = 0.17,
  reach = 0,
) {
  const p = brakemanPose();
  const bend = Math.max(0, Math.min(1, (1.11 - height) / 0.6));
  const tilt = 0.12 + 0.58 * bend;
  p.hip = point(-0.15 * bend, 0, 0.86 - 0.29 * bend);
  const spine = (d: number) =>
    point(p.hip.x + d * Math.sin(tilt), 0, p.hip.z + d * Math.cos(tilt));
  p.shoulder = spine(0.54);
  p.head = spine(0.78);
  for (const i of [0, 1]) {
    const sign = i === 0 ? -1 : 1;
    const foot = sign * 0.06;
    const step = sign * (0.16 + 0.1 * bend + Math.sin(stride) * 0.09);
    p.feet[i] = point(foot, step, Math.max(0, sign * Math.cos(stride)) * 0.045);
    p.knees[i] = point(foot * 0.5 + 0.22 * bend, step, 0.45 - bend * 0.055);
    p.hands[i] = point(0.49, sign * halfGrip + reach, height);
    p.elbows[i] = elbow(p, sign, p.hands[i]);
  }
  const parts = placedPersonnel('brakeman', at, at.x > 0 ? Math.PI : 0, p);
  for (const part of parts)
    if (part.id.endsWith(':torso')) part.shapes = jacket(p, 'brakeman');
  return parts;
}
