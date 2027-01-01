import {
  point,
  transform,
  type Vec3,
  type PlacedPart,
} from './modular/assembly';
import { shovelRestPose } from './bulk-shoveling';
import { placedPersonnel } from './personnel-model';
import { personnelPose } from './personnel-poses';
import { elbow, jacket } from './loading-posture';

export const shovelStand = point(21, -3.73, 0.017);
export const parking = point(22.95, -3.92, shovelStand.z);
const axle = point(-0.61, 0, 0.237);
export function ramp(x: number) {
  const u = Math.min(1, Math.max(0, x));
  return u * u * (3 - 2 * u);
}
function pitch(p: Vec3, a: number) {
  const x = p.x - axle.x,
    z = p.z - axle.z;
  return point(
    axle.x + x * Math.cos(a) - z * Math.sin(a),
    p.y,
    axle.z + z * Math.cos(a) + x * Math.sin(a),
  );
}
export function haul(t: number, raising?: number) {
  const u = 32 - Math.abs(t - 32);
  const lift = raising ?? ramp(u - 20);
  const tip = ramp((u - 30) / 1.6);
  const angle = 0.135 * lift + 0.98 * tip;
  const distance = 7.2 * Math.min(1, Math.max(0, (u - 21) / 9));
  const position = point(parking.x - distance, parking.y, parking.z);
  const grip = pitch(point(1, 0, 0.69), angle);
  const stand = point(position.x + grip.x + 0.35, position.y, position.z);
  return { u, angle, position, distance, grip, stand, lift, tip };
}
type Trip = ReturnType<typeof haul>;
type Shapes = PlacedPart['shapes'];
export function tilted(shapes: Shapes, angle: number) {
  return shapes.map((s) => {
    if (s.kind === 'surface')
      return { ...s, points: s.points.map((p) => pitch(p, angle)) };
    if (s.kind === 'tube')
      return { ...s, from: pitch(s.from, angle), to: pitch(s.to, angle) };
    return s;
  });
}
function route(t: number, m: Trip) {
  const { u, stand, distance } = m;
  const out = t <= 32;
  const a = ramp((u - 16.35) / 0.85),
    b = ramp((u - 16.9) / 2.5),
    c = ramp((u - 19) / 0.85);
  const feet = point(
    shovelStand.x + (stand.x - shovelStand.x) * b,
    shovelStand.y + 0.62 * a + (stand.y - shovelStand.y - 0.62) * c,
    stand.z,
  );
  const yaw = out
    ? -1.47 + 1.47 * a - Math.PI * c
    : -1.47 - (Math.PI - 1.47) * a;
  const stride = 3.6 * b + distance + 1.2 * m.tip;
  const phase = Math.round(stride * 20) % 24;
  const step = Math.sin((phase * Math.PI) / 12);
  const up =
    (out ? 1 : -1) *
    Math.cos((phase * Math.PI) / 12) *
    Math.min(1, Math.abs(step) * 3);
  return { feet, yaw, step, up, phase, out };
}

function walking(m: Trip, r: ReturnType<typeof route>) {
  const p = personnelPose('fireman');
  const hold = ramp((m.u - 19.5) * 2);
  const bend = hold - m.lift;
  const lean = 0.09 + 0.31 * bend - 0.09 * m.tip;
  p.hip = point(0, 0, 0.88 - 0.14 * bend);
  const spine = (d: number) =>
    point(d * Math.sin(lean), 0, p.hip.z + d * Math.cos(lean));
  p.shoulder = spine(0.54);
  p.head = spine(0.76);
  for (const i of [0, 1]) {
    const s = i ? 1 : -1;
    const step = s * r.step * 0.25,
      up = Math.max(0, s * r.up);
    p.feet[i] = point(step, s * 0.12, up * 0.085);
    p.knees[i] = point(
      step / 2 + 0.12 * up + 0.15 * bend,
      s * 0.12,
      0.46 - 0.07 * bend,
    );
    p.hands[i] = point(
      (0.13 - step * 0.65) * (1 - hold) + 0.35 * hold,
      s * (0.23 + 0.055 * hold),
      0.84 + (m.grip.z - 0.84) * hold,
    );
    p.elbows[i] = elbow(p, s, p.hands[i]);
  }
  if (m.u < 16.45) release(p, ramp((m.u - 16) / 0.45));
  return dress(p);
}
function release(p: ReturnType<typeof personnelPose>, f: number) {
  const start = shovelRestPose();
  const blend = (a: Vec3, b: Vec3) =>
    point(a.x + (b.x - a.x) * f, a.y + (b.y - a.y) * f, a.z + (b.z - a.z) * f);
  for (const key of ['hip', 'shoulder', 'head'] as const)
    p[key] = blend(start[key], p[key]);
  for (const i of [0, 1]) {
    for (const key of ['knees', 'hands', 'feet'] as const)
      p[key][i] = blend(start[key][i], p[key][i]);
    p.elbows[i] = elbow(p, i ? 1 : -1, p.hands[i]);
  }
}
function dress(p: ReturnType<typeof personnelPose>) {
  const parts = placedPersonnel('fireman', point(), 0, p).filter(
    (p) => !p.id.endsWith(':equipment'),
  );
  for (const part of parts)
    if (part.id.endsWith(':torso')) part.shapes = jacket(p, 'fireman');
  return parts;
}
const poses = new Map<string, PlacedPart[]>();
export function porter(t: number, m: Trip) {
  const r = route(t, m);
  const key = [
    r.out,
    Math.round(16 * ramp((m.u - 16) / 0.45)),
    r.phase,
    Math.round(m.angle * 100),
    Math.round(16 * ramp((m.u - 19.5) * 2)),
  ].join(':');
  let parts = poses.get(key);
  if (!parts) {
    parts = walking(m, r);
    poses.set(key, parts);
  }
  return parts.map((p) => ({
    ...p,
    id: 'gravel-life:' + p.id,
    position: transform(p.position, r.feet, r.yaw),
    angle: p.angle + r.yaw,
  }));
}
