import { stockYard, feedRun, horseSupplies } from './animal-yard';
import { animalRamp, rampPart, type AnimalRamp } from './animal-ramp';
import {
  point as p,
  transform,
  type PlacedPart,
  type Vec3,
} from './modular/assembly';
import { placedPersonnel } from './personnel-model';
import { brakemanPose } from './personnel-poses';
import { pfwHorseHead } from './pfw-horse';
import { cattleParts, pastureObject } from './village-livestock';
import { tube, surface } from './platform-primitives';

const dark = 0x342820;
const sides = [-1, 1];
const horseCoat = 0x875238;
const torso = (horse: boolean, i: number) =>
  pastureObject(horse ? 'pasture-horse' : 'pasture-sheep', i)
    .shapes.filter((shape) => shape.kind === 'surface')
    .map((shape) =>
      horse
        ? shape
        : surface(
            shape.points.map((q) => p(q.x * 0.77, q.y * 0.81, q.z * 0.8)),
            shape.color,
          ),
    );
const bodies = [torso(false, 0), torso(false, 1), torso(true, 0)];
const head = pfwHorseHead(0);
const piece = (
  id: string,
  position: Vec3,
  angle: number,
  shapes: PlacedPart['shapes'],
): PlacedPart => ({
  id: 'stock:' + id,
  position,
  angle,
  origin: p(),
  shapes,
});

function foot(path: number, offset: number, stride: number) {
  const f = (path / stride + offset) % 1;
  const swing = Math.max(0, (f - 0.6) / 0.4);
  return {
    x: stride * (0.3 - f + swing * swing * (3 - 2 * swing)),
    z: stride * 0.105 * Math.sin(Math.PI * swing),
  };
}

type Walk = {
  ramp: AnimalRamp;
  dir: number;
  angle: number;
  path: number;
  coat?: number;
  y: number;
};
function leg(w: Walk, horse: boolean, side: number, front: number) {
  const x = front * (horse ? 0.53 : 0.232);
  const y = side * (horse ? 0.19 : 0.124);
  const step = foot(
    w.path,
    (side + 1) * 0.25 + (front + 1) * 0.125,
    horse ? 1.06 : 0.54,
  );
  const z = (u: number) => w.ramp.floor(w.y + w.dir * u) - w.ramp.floor(w.y);
  const hoof = p(x + step.x, y, z(x + step.x) + step.z + 0.018);
  const ankle = p(hoof.x - 0.025, y, hoof.z + (horse ? 0.124 : 0.065));
  const knee = p(
    x + step.x * 0.45 + front * (horse ? 0.09 : 0.035),
    y,
    (horse ? 0.49 : 0.224) + (ankle.z - (horse ? 0.142 : 0.083)) * 0.73,
  );
  const coat = w.coat ?? (horse ? horseCoat : 0xe1d6be);
  const hip = p(x, y, w.coat ? 1.04 : horse ? 1.18 : 0.465);
  const thigh = p(x + step.x * 0.12, y, horse ? 0.81 : 0.36);
  return [
    tube(hip, thigh, horse ? 0.134 : 0.059, coat),
    tube(thigh, knee, horse ? 0.082 : 0.047, coat),
    tube(knee, ankle, horse ? 0.048 : 0.029, dark),
    tube(ankle, hoof, horse ? 0.069 : 0.04, dark),
  ];
}

function sheep(w: Walk, i: number) {
  const bob = 0.024 * Math.sin(w.path * 11.63 + i);
  const poll = p(0.38, 0, 0.742 + bob);
  const at = p(i ? 0.31 : -0.31, w.y, w.ramp.floor(w.y));
  return piece('sheep:' + i, at, w.angle, [
    ...bodies[i],
    tube(p(0.21, 0, 0.49), poll, 0.115, 0xe6dcc8),
    tube(poll, p(0.55, 0, poll.z - 0.146), 0.088, dark),
    tube(p(-0.346, 0, 0.54), p(-0.44, 0, 0.377), 0.057, 0xe6dcc8),
    ...sides.flatMap((s) => [
      tube(poll, p(0.324, 0.172 * s, poll.z - 0.036), 0.036, dark),
      tube(
        p(0.418, s * 0.074, poll.z - 0.021),
        p(0.418, s * 0.101, poll.z - 0.021),
        0.016,
        0x15120e,
      ),
      ...sides.flatMap((d) => leg(w, false, s, d)),
    ]),
  ]);
}

function guide(w: Walk, at: Vec3, halter: Vec3) {
  const pose = brakemanPose();
  const arm = 0.174 * Math.sin(w.path * 2 * Math.PI);
  pose.elbows = [p(0.08, -0.26, 1.076), p(arm, 0.22, 1.04)];
  pose.hands = [p(0.35, -0.32, 1.206), p(arm * 1.6, 0.21, 0.783)];
  for (const [i, s] of sides.entries()) {
    const step = foot(w.path, i * 0.5, 1.02);
    const z = w.ramp.floor(at.y + w.dir * step.x) - at.z + step.z;
    pose.feet[i] = p(step.x, s * 0.106, z);
    pose.knees[i] = p(step.x * 0.5 + 0.057 + step.z, s * 0.106, 0.46 + z * 0.5);
  }
  const grip = transform(pose.hands[0], at, w.angle);
  const mid = p(
    (grip.x + halter.x) / 2,
    (grip.y + halter.y) / 2,
    (grip.z + halter.z) / 2 - 0.096,
  );
  return [
    ...placedPersonnel('brakeman', at, w.angle, pose),
    piece('rein', p(), 0, [
      tube(grip, mid, 0.015, dark),
      tube(mid, halter, 0.015, dark),
    ]),
  ];
}

function horse(w: Walk) {
  const center = p(w.dir * 0.155, w.y, w.ramp.floor(w.y));
  const nose = transform(
    p(1.02, 0, 1.078 + 0.033 * Math.sin(w.path * 6)),
    center,
    w.angle,
  );
  const tail = p(-0.96, Math.sin(w.path * 5) * 0.097, 0.56);
  const y = w.y + 0.99 * w.dir;
  return [
    piece('horse', center, w.angle, bodies[2]),
    piece('head', nose, w.angle, head),
    piece('gait', center, w.angle, [
      tube(p(-0.74, 0, 1.42), tail, 0.081, dark),
      tube(tail, p(-1.04, tail.y, 0.34), 0.048, dark),
      ...sides.flatMap((s) => sides.flatMap((d) => leg(w, true, s, d))),
    ]),
    ...guide(
      w,
      p(-w.dir * 0.489, y, w.ramp.floor(y)),
      transform(p(0.329, 0.095, 0.428), nose, w.angle),
    ),
  ];
}

function flock(w: Walk, elapsed: number, still: boolean) {
  const at = p(-1.18, w.ramp.end - 0.59);
  const pose = brakemanPose();
  pose.hands[1] = p(
    0.47,
    0.26,
    1.25 + (still ? 0 : 0.125 * Math.sin(w.path * 4)),
  );
  return [
    ...stockYard(w.ramp.end, w.y - w.ramp.end),
    ...feedRun(w.ramp.end, elapsed * 0.5),
    ...waitingPair(w, elapsed),
    sheep(w, 0),
    sheep({ ...w, y: w.y + 0.265 * w.dir, path: w.path + 0.265 }, 1),
    ...placedPersonnel('brakeman', at, Math.atan2(w.y - at.y, 1.18), pose),
  ];
}

export function animalTransfer(
  horses: boolean,
  elapsed: number,
  loading: boolean,
  rise: number,
  still = false,
): PlacedPart[] {
  const ramp = animalRamp(horses, rise);
  const dir = loading ? -1 : 1;
  const inside = horses ? 0.275 : 0;
  const outside = ramp.end + (horses ? 3.12 : 2.12);
  const path = ((elapsed % 12) / 12) * (outside - inside);
  const y = loading ? outside - path : inside + path;
  const walk = { ramp, dir, angle: (dir * Math.PI) / 2, path, y };
  return [
    rampPart(ramp),
    ...(horses
      ? [...horse(walk), ...horseSupplies(ramp.end, y - ramp.end, elapsed)]
      : flock(walk, elapsed, still)),
  ];
}

function waitingPair(w: Walk, elapsed: number) {
  if (w.dir < 0 ? elapsed >= 12 : elapsed < 12) return [];
  const distance = Math.min(1.34, Math.abs(elapsed - 12) * 0.74);
  const waiting = { ...w, y: w.ramp.end + 2.12 + distance, path: distance };
  return [0, 1].map((i) => ({
    ...sheep({ ...waiting, y: waiting.y + i * 0.265 * w.dir }, i),
    id: 'stock:waiting:' + i,
  }));
}

const cattle = cattleParts(2);
function cow(w: Walk) {
  const center = p(0, w.y, w.ramp.floor(w.y));
  const tail = p(-0.99, 0.13 * Math.sin(w.path * 5), 0.52);
  const sway = 0.035 * Math.sin(w.path * 6);
  return [
    piece('cow', center, w.angle, cattle.body),
    piece('cow:head', p(0, w.y, center.z + sway), w.angle, cattle.head),
    piece('cow:gait', center, w.angle, [
      tube(p(-0.75, 0, 1.27), tail, 0.024, 0xeee2ca),
      tube(tail, p(-1.04, tail.y, 0.31), 0.043, dark),
      ...sides.flatMap((s) => sides.flatMap((d) => leg(w, true, s, d))),
    ]),
    ...placedPersonnel(
      'brakeman',
      p(-1.1, w.ramp.end - 0.8),
      Math.atan2(w.y - w.ramp.end + 0.8, 1.1),
      brakemanPose(),
    ),
  ];
}
export function cattleTransfer(
  elapsed: number,
  loading: boolean,
  rise: number,
) {
  const ramp = animalRamp(false, rise);
  const dir = loading ? -1 : 1;
  const outside = ramp.end + 3.03;
  const path = (elapsed / 24) * outside;
  const y = loading ? outside - path : path;
  const walk = { ramp, dir, angle: (dir * Math.PI) / 2, path, y };
  return [
    rampPart(ramp),
    ...stockYard(ramp.end, y - ramp.end, true),
    ...feedRun(ramp.end, elapsed * 0.5),
    ...cow({ ...walk, coat: cattle.coat }),
  ];
}
