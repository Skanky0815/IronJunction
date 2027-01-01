import { pressure, storage, tarStorage } from './pump-station';
import { tankPumping } from '../shared/tank-pumping';
export { tankPumping };
import { wheelRing } from './goods-wagon-primitives';
import { elbow, jacket } from './loading-posture';
import {
  point as p,
  transform,
  type PlacedPart,
  type Vec3,
} from './modular/assembly';
import { placedPersonnel } from './personnel-model';
import { brakemanPose } from './personnel-poses';
import { box, tube } from './platform-primitives';

const green = 0x455448;
const iron = 0x393e3b;
const steel = 0x968e7d;
const red = 0x863e2b;
const tau = Math.PI * 2;
const part = (
  id: string,
  shapes: PlacedPart['shapes'],
  x: number,
): PlacedPart => ({
  id: 'tank-transfer:' + id,
  origin: p(),
  position: p(x),
  shapes,
  angle: 0,
});

function pumpBody() {
  const x = 0.35;
  const line = (z: number) => p(x, 3.61, z);
  return [
    box(-0.02, 3.24, 0, 1.59, 0.86, 0.135, 0x938974, 'stone'),
    box(0.06, 3.34, 0.135, 1.43, 0.65, 0.095, iron, 'iron'),
    box(0.92, 3.52, 0.23, 0.37, 0.38, 0.425, green, 'iron'),
    tube(p(1.105, 3.32, 0.615), p(1.105, 3.94, 0.615), 0.087, iron),
    tube(line(0.23), line(0.85), 0.146, green),
    tube(line(0.85), line(1.04), 0.101, green),
    tube(line(1.04), line(1.08), 0.114, steel),
    ...[0.285, 0.795].map((z) => tube(line(z), line(z + 0.045), 0.166, iron)),
    tube(line(0.41), p(x, 3.19, 0.41), 0.082, iron),
    tube(p(x, 3.24, 0.41), p(x, 3.16, 0.41), 0.103, steel),
    tube(line(0.62), p(x, 3.96, 0.62), 0.072, green),
    tube(p(x, 3.96, 0.62), p(x, 3.96, 0.13), 0.072, green),
    tube(p(x, 3.96, 0.16), p(x, 3.96, 0.26), 0.106, iron),
    ...wheelRing(1.105, 3.415, 0.615, 0.318, 0.268, 0.081, red),
  ];
}

const pump = pumpBody();

function flywheel(angle: number) {
  const rim = (a: number) =>
    p(1.105 + 0.284 * Math.cos(a), 3.415, 0.615 + 0.284 * Math.sin(a));
  const pin = p(
    1.105 + 0.111 * Math.cos(angle),
    3.315,
    0.615 + 0.111 * Math.sin(angle),
  );
  const piston = p(
    pin.x - Math.sqrt(0.43 ** 2 - (pin.z - 0.615) ** 2),
    pin.y,
    0.615,
  );
  return [
    ...[0, 1, 2].map((i) =>
      tube(
        rim(angle + (i * tau) / 6),
        rim(angle + (i * tau) / 6 + Math.PI),
        0.027,
        red,
      ),
    ),
    tube(p(1.105, 3.36, 0.615), p(pin.x, 3.36, pin.z), 0.048, iron),
    tube(pin, p(pin.x, 3.39, pin.z), 0.042, steel),
    tube(pin, piston, 0.032, steel),
    tube(piston, p(0.35, pin.y, 0.615), 0.037, steel),
    tube(p(0.35, pin.y, 0.615), p(0.53, pin.y, 0.615), 0.104, green),
    tube(p(0.35, pin.y, 0.615), p(0.35, 3.61, 0.615), 0.104, green),
  ];
}

function ease(t: number, start: number, stop: number) {
  const a = Math.min(1, Math.max(0, (t - start) / (stop - start)));
  return a * a * (3 - 2 * a);
}

function nozzle(rise: number, progress: number) {
  const phase = Math.min(progress, 1 - progress);
  const loose = 1 - ease(phase, 0, 0.067);
  const y = 1.39 + 0.48 * loose;
  const z = rise + 0.81 - (rise + 0.09) * loose;
  const seat = ease(phase, 0.067, 0.085);
  const turn = (ease(phase, 0.085, 0.12) * Math.PI) / 2;
  const grip = p(
    -0.122,
    y + 0.34 + 0.165 * Math.sin(turn),
    z + 0.165 * Math.cos(turn),
  );
  return { loose, y, z, seat, grip };
}

type Coupling = ReturnType<typeof nozzle>;

function fittings({ y, z, grip }: Coupling, tar: boolean) {
  const ring = tar ? 0xb15b34 : 0xbba463;
  const at = (d: number) => p(0, y + d, z);
  return [
    tube(at(0), at(0.42), 0.076, iron),
    tube(at(0), at(0.112), 0.096, ring),
    tube(at(0.108), at(0.161), 0.103, iron),
    tube(at(0.29), at(0.39), 0.102, ring),
    tube(at(0.34), p(-0.122, y + 0.34, z), 0.039, iron),
    tube(p(-0.122, y + 0.34, z), grip, 0.027, red),
    tube(grip, p(grip.x - 0.064, grip.y, grip.z), 0.039, red),
  ];
}

function hose({ y, z, loose }: Coupling, tar: boolean) {
  const base = tar ? 0.071 : 0.057;
  const path = [
    p(0, y + 0.4, z),
    p(0.035, y + 0.493, z - 0.038),
    p(0.14 + loose * 0.18, y + 0.576, z * 0.8),
    p(0.29 + loose * 0.4, y + 0.658, z * 0.47),
    p(0.47 + loose * 0.53, 2.38 + loose * 0.23, base + 0.108),
    p(0.59 + loose * 0.47, 2.59 + loose * 0.16, base),
    p(0.52 + loose * 0.28, 2.82 + loose * 0.08, base + 0.03),
    p(0.37, 3.015, 0.31),
    p(0.35, 3.08, 0.407),
    p(0.35, 3.19, 0.41),
  ];
  return path.slice(1).map((b, i) => tube(path[i], b, base, 0x292827));
}

function glance(head: PlacedPart, pivot: Vec3, t: number) {
  const phase = t % 9;
  const yaw = 0.9 * (ease(phase, 1, 2) - ease(phase, 4, 5));
  const rotated = transform(pivot, p(), yaw);
  head.angle += yaw;
  head.position.x += pivot.x - rotated.x;
  head.position.y += pivot.y - rotated.y;
}

function operator(q: Coupling, x: number, t: number) {
  const pose = brakemanPose();
  const bend = Math.max(0, Math.min(1, (1.24 - q.z) / 0.52));
  const tilt = 0.19 + 0.47 * bend;
  pose.hip = p(-0.11 * bend, 0, 0.871 - 0.217 * bend);
  const spine = (d: number) =>
    p(pose.hip.x + d * Math.sin(tilt), 0, pose.hip.z + d * Math.cos(tilt));
  pose.shoulder = spine(0.54);
  pose.head = spine(0.78);
  const y = 2.035;
  const hand = (v: Vec3) => p(v.x + 0.475, v.y - y, v.z);
  pose.hands[0] = hand(p(-0.08, q.y + 0.19, q.z));
  pose.hands[1] = hand(p(-0.14, q.grip.y, q.z + q.seat * (q.grip.z - q.z)));
  for (const i of [0, 1]) {
    pose.knees[i].x += bend * 0.19;
    pose.knees[i].z -= bend * 0.07;
    pose.elbows[i] = elbow(pose, i * 2 - 1, pose.hands[i]);
  }
  const parts = placedPersonnel('brakeman', p(x - 0.475, y), 0, pose);
  for (const item of parts) {
    if (item.id.endsWith(':torso')) item.shapes = jacket(pose, 'brakeman');
    if (item.id.endsWith(':head')) glance(item, pose.head, t);
  }
  return parts;
}

function rotation(elapsed: number, progress: number, loading: boolean) {
  if (!tankPumping(progress)) return 0;
  const cycles = Math.round((elapsed / progress) * 0.76 * 0.85);
  return ((loading ? 1 : -1) * tau * cycles * (progress - 0.12)) / 0.76;
}

export function tankTransfer(
  tar: boolean,
  elapsed: number,
  loading: boolean,
  rise: number,
  progress: number,
  outletX = 0,
  still = false,
): PlacedPart[] {
  const q = nozzle(rise, progress);
  const angle = still ? 0 : rotation(elapsed, progress, loading);
  return [
    part('pump', pump, outletX),
    part('storage', tar ? tarStorage : storage, outletX),
    part('gauge', pressure(angle, tankPumping(progress)), outletX),
    part('flywheel', flywheel(angle), outletX),
    part('coupling', fittings(q, tar), outletX),
    part('hose', hose(q, tar), outletX),
    ...operator(
      q,
      outletX,
      !still && tankPumping(progress)
        ? (elapsed * (Math.min(progress, 1 - progress) - 0.12)) / progress
        : 0,
    ),
  ];
}
