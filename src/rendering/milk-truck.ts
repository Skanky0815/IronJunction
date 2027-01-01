import { churn } from './cold-freight';
import { elbow, jacket } from './loading-posture';
import {
  point,
  transform,
  type PlacedPart,
  type Vec3,
} from './modular/assembly';
import { placedPersonnel } from './personnel-model';
import { brakemanPose } from './personnel-poses';
import { surface, tube } from './platform-primitives';

const radius = 0.204;
const iron = 0x383936;
const wood = 0x92633b;
const sides = [-1, 1];
const can = churn(0, 0);

export function truckTilt(angle: number) {
  const c = Math.cos(angle),
    s = Math.sin(angle);
  return (x: number, y: number, z: number) =>
    point(x, y * c + (z - radius) * s, radius + (z - radius) * c - y * s);
}

type Tilt = ReturnType<typeof truckTilt>;

function wheel(side: number, spin: number) {
  const x = side * 0.293;
  const rim = (i: number) => {
    const a = spin + (i * Math.PI) / 8;
    return point(x, 0.19 * Math.sin(a), radius + 0.19 * Math.cos(a));
  };
  const center = point(x, 0, radius);
  return [
    ...Array.from({ length: 16 }, (_, i) =>
      tube(rim(i), rim(i + 1), 0.014, iron),
    ),
    ...Array.from({ length: 8 }, (_, i) =>
      tube(center, rim(2 * i), 0.013, wood),
    ),
    tube(point(x - 0.045, 0, radius), point(x + 0.045, 0, radius), 0.047, iron),
  ];
}

function frame(at: Tilt) {
  return [
    surface(
      [
        at(-0.25, -0.54, 0.028),
        at(0.25, -0.54, 0.028),
        at(0.25, -0.065, 0.028),
        at(-0.25, -0.065, 0.028),
      ],
      iron,
    ),
    tube(at(-0.32, 0, radius), at(0.32, 0, radius), 0.028, iron),
    ...[0.06, 0.39, 0.74].map((z) =>
      tube(at(-0.22, -0.08, z), at(0.22, -0.08, z), 0.026, wood, 'timber'),
    ),
    ...sides.flatMap((s) => {
      const end = (y: number, z: number) => at(s * 0.215, y, z);
      return [
        tube(end(-0.08, 0.03), end(-0.08, 1.12), 0.034, wood, 'timber'),
        tube(end(-0.08, 1.12), end(0.16, 1.12), 0.025, wood, 'timber'),
        tube(end(-0.08, 0.33), end(0, radius), 0.023, iron),
        tube(end(-0.08, 0.04), end(0, radius), 0.023, iron),
      ];
    }),
  ];
}

function handler(at: Tilt, path: Path) {
  const p = brakemanPose();
  const grip = at(0, 0.095, 1.12);
  const phase = ((path.distance + grip.y - 0.095 - path.angle) * Math.PI) / 0.4;
  for (const i of [0, 1]) {
    const side = i ? 1 : -1;
    const step = side * Math.sin(phase);
    p.hands[i] = point(0.46, side * 0.215, grip.z);
    p.elbows[i] = elbow(p, side, p.hands[i]);
    p.feet[i] = point(
      0.16 * step,
      side * 0.135,
      Math.max(0, side * Math.sin(phase * 2)) * 0.065,
    );
    p.knees[i] = point(0.1 + step * 0.08, side * 0.135, 0.46);
  }
  const pos = transform(point(0, grip.y + 0.46), path.position, path.angle);
  return placedPersonnel('brakeman', pos, path.angle - Math.PI / 2, p);
}

function phase(t: number, start: number, end: number) {
  const x = Math.min(1, Math.max(0, (t - start) / (end - start)));
  return x * x * (3 - 2 * x);
}

const quarter = Math.PI / 2;
const start = 2.67;
const destination = 3.42;
const drop = -0.2;
type Path = ReturnType<typeof route>;

function route(u: number, z: number) {
  const away = phase(u, 3.2, 4.55) - phase(u, 9.3, 10.6);
  const angle = -quarter * (phase(u, 4.55, 5.95) - phase(u, 8.35, 9.3));
  const x =
    drop * phase(u, 5.95, 6.45) +
    0.62 * phase(u, 7.3, 8.1) -
    0.42 * phase(u, 9.3, 10.6);
  const y = start + (destination - start) * away;
  const distance = y - start + x;
  return { angle, position: point(x, y, z), distance };
}

export function truckLoader(u: number, z: number, pickup = 0.808, rest = 0) {
  const turn = phase(u, 0.12, 1.32);
  const lower = phase(u, 1.32, 2.38);
  const release = phase(u, 2.38, 2.95);
  const bend = lower - release;
  const angle = quarter * (2 * turn - 1) - Math.PI * phase(u, 3.6, 5.3);
  const position = point(0, 1.85, z);
  const height = 0.028 + (pickup - 0.028) * (1 - lower);
  const reach = 0.4 + 0.11 * turn - 0.18 * release;
  const hold = height + 0.56 + 0.35 * release;
  const pose = liftingPose(
    reach * (1 - rest) + 0.1 * rest,
    hold * (1 - rest) + 0.84 * rest,
    bend,
    turn,
  );
  const parts = placedPersonnel('brakeman', position, angle, pose);
  for (const part of parts)
    if (part.id.endsWith(':torso')) part.shapes = jacket(pose, 'brakeman');
  const center = transform(point(reach, 0, height), position, angle);
  return { parts, center, angle: angle - quarter };
}

export function liftingPose(
  reach: number,
  height: number,
  bend: number,
  turn: number,
) {
  const p = brakemanPose();
  const lean = 0.1 + 0.55 * bend;
  p.hip = point(-0.13 * bend, 0, 0.86 - 0.26 * bend);
  const spine = (length: number) =>
    point(
      p.hip.x + length * Math.sin(lean),
      0,
      p.hip.z + length * Math.cos(lean),
    );
  p.shoulder = spine(0.54);
  p.head = spine(0.78);
  for (const i of [0, 1]) {
    const side = i ? 1 : -1;
    p.hands[i] = point(reach, side * 0.215, height);
    p.elbows[i] = elbow(p, side, p.hands[i]);
    const lift = Math.max(0, side * Math.sin(turn * 4 * Math.PI));
    p.feet[i] = point(side * 0.07, side * 0.17, 0.06 * lift);
    const knee = side * 0.05 + 0.21 * bend;
    p.knees[i] = point(knee, side * 0.17, 0.45 - 0.045 * bend);
  }
  return p;
}

function shipment(
  u: number,
  path: Path,
  at: Tilt,
  lift: ReturnType<typeof truckLoader>,
): PlacedPart {
  const id = 'ramp:shipment',
    origin = point();
  if (u < 2.38) {
    const { angle, center: position } = lift;
    return { id, origin, angle, position, shapes: can };
  }
  if (u >= 7.3) {
    const z = path.position.z + 0.028 * (1 - phase(u, 7.65, 7.95));
    const position = point(drop - 0.31, destination, z);
    return { id, origin, angle: -quarter, position, shapes: can };
  }
  const move = (q: Vec3) => at(q.x, q.y - 0.31, q.z + 0.028);
  const shapes = can.map((s) => ({ ...s, from: move(s.from), to: move(s.to) }));
  return { id, origin, angle: path.angle, position: path.position, shapes };
}

export function milkTruck(elapsed: number, z: number, loading: boolean) {
  const t = elapsed % 12;
  const u = loading ? 12 - t : t;
  const path = route(u, z);
  const lift = truckLoader(u, z);
  const tip = phase(u, 2.88, 3.55) - phase(u, 6.35, 7.15);
  const empty = phase(u, 8.1, 8.55) - phase(u, 10.45, 11.05);
  const at = truckTilt(0.48 * tip + 0.26 * empty);
  return [...handTruck(path, at), ...lift.parts, shipment(u, path, at, lift)];
}

export function handTruck(path: Path, at: Tilt, parked = false) {
  const part = (id: string, shapes: PlacedPart['shapes']): PlacedPart => ({
    id,
    origin: point(),
    position: path.position,
    angle: path.angle,
    shapes,
  });
  const wheelPart = (s: number) =>
    part(
      'ramp:wheel:' + s,
      wheel(s, (path.distance + s * 0.293 * path.angle) / radius),
    );
  return [
    part('ramp:sackkarre', frame(at)),
    ...sides.map(wheelPart),
    ...(parked ? [] : handler(at, path)),
  ];
}
