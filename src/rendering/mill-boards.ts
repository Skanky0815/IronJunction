import { elbow, jacket } from './loading-posture';
import { point, transform, type PlacedPart } from './modular/assembly';
import { placedPersonnel } from './personnel-model';
import { brakemanPose } from './personnel-poses';
import { box } from './platform-primitives';

export const BOARD_PERIOD = 56;
export const BOARD_CENTER = point(-9.5, 7.9);
const gate = 4;
const drying = -23;
const lane = BOARD_CENTER.y;
const floor = 0.017;
const offset = 0.48;
const rest = 0.73;
const material = [
  box(-2.35, -0.11, 0, 4.7, 0.22, 0.095, 0xd7ae76, 'cargoWood'),
];

const rackShapes = [
  box(-2.38, -0.125, rest - 0.2, 4.76, 0.25, 0.2, 0xb88a59, 'cargoWood'),
  ...[-1, 1].flatMap((side) => {
    const a = side * 1.24;
    return [
      box(
        a - 0.07,
        -0.27,
        rest - 0.31,
        0.14,
        0.54,
        0.11,
        0x865834,
        'hutTimber',
      ),
      ...[-0.22, 0.14].map((y) =>
        box(a - 0.045, y, 0, 0.09, 0.08, rest - 0.31, 0x735436, 'hutTimber'),
      ),
    ];
  }),
];

function rack(x: number): PlacedPart {
  return {
    id: 'mill-life:rack:' + x,
    origin: point(),
    position: point(x, lane - offset, floor),
    angle: 0,
    shapes: rackShapes,
  };
}

const racks = [rack(gate), rack(drying)];
export function boardRest(): PlacedPart[] {
  return racks;
}

function ramp(t: number) {
  const x = Math.max(0, Math.min(1, t));
  return x * x * (3 - 2 * x);
}

function motion(t: number) {
  const loaded = t < 29;
  const walk = loaded ? (t - 2) / 24 : (t - 30) / 25;
  const u = Math.max(0, Math.min(1, walk));
  const x = loaded ? gate - 27 * u : drying + 27 * u;
  const turn = loaded
    ? ramp(t - 1) - ramp(t - 26)
    : ramp(t - 29) - ramp(t - 55);
  const yaw = ((loaded ? -turn : turn) * Math.PI) / 2;
  const phase =
    walk > 0 && walk < 1 ? Math.round(((u * 25) % 1) * 24) % 24 : 24;
  const lift = ramp((t - 0.35) / 0.65) - ramp((t - 27) / 0.65);
  const grip = ramp(t / 0.35) - ramp((t - 27.65) / 0.35);
  return { x, yaw, phase, lift, grip, loaded };
}

type Motion = ReturnType<typeof motion>;

function handPosition(s: number, step: number, { lift, grip, yaw }: Motion) {
  const hand = transform(point(offset, s * 0.17), point(), -yaw);
  const hold = grip * (s > 0 ? 1 : 1 - ramp(-yaw * 1.6));
  return point(
    (0.14 - 0.75 * step) * (1 - hold) + hand.x * hold,
    s * 0.24 * (1 - hold) + hand.y * hold,
    0.84 * (1 - hold) + (rest + 0.24 * lift) * hold,
  );
}

function carryingPose(m: Motion) {
  const { phase, lift, grip } = m;
  const p = brakemanPose();
  const bend = grip - lift;
  const tilt = 0.08 + 0.43 * bend;
  p.hip = point(-0.105 * bend, 0, 0.88 - 0.16 * bend);
  const spine = (d: number) =>
    point(p.hip.x + d * Math.sin(tilt), 0, p.hip.z + d * Math.cos(tilt));
  p.shoulder = spine(0.51);
  p.head = spine(0.74);
  const a = (phase * Math.PI) / 12;
  for (const i of [0, 1]) {
    const s = i ? 1 : -1;
    const step = s * 0.26 * Math.sin(a);
    const up = phase === 24 ? 0 : Math.max(0, s * Math.cos(a));
    p.feet[i] = point(step, s * 0.117, 0.09 * up);
    p.knees[i] = point(
      step * 0.5 + 0.14 * up + 0.15 * bend,
      s * 0.117,
      0.48 - 0.08 * bend,
    );
    p.hands[i] = handPosition(s, step, m);
    p.elbows[i] = elbow(p, s, p.hands[i]);
  }
  const parts = placedPersonnel('brakeman', point(), 0, p);
  for (const part of parts)
    if (part.id.endsWith(':torso')) part.shapes = jacket(p, 'brakeman');
  return parts;
}

const poses = new Map<number, PlacedPart[]>();
function workers(m: Motion) {
  const key =
    m.phase === 24
      ? 100 +
        Math.round(32 * m.lift) +
        Math.round(32 * m.grip) * 64 +
        Math.round(16 * m.yaw) * 4096
      : m.phase + (m.loaded ? 0 : 25);
  let pose = poses.get(key);
  if (!pose) {
    pose = carryingPose(m);
    poses.set(key, pose);
  }
  const angle = m.yaw - Math.PI / 2;
  return [-1, 1].flatMap((side) => {
    const feet = point(m.x + side * 1.83, lane, floor);
    return pose.map((p) => ({
      ...p,
      id: 'mill-life:carrier:' + side + ':' + p.id,
      position: transform(p.position, feet, angle),
      angle: p.angle + angle,
    }));
  });
}

export function boardLife(time: number): PlacedPart[] {
  const t = time % BOARD_PERIOD;
  const m = motion(t);
  const feed = 0.11 * (ramp(t - 33) - ramp(t - 50));
  const x = t < 29 ? m.x : t < 42 ? drying : gate;
  return [
    ...racks,
    ...workers(m),
    {
      id: 'mill-life:board',
      origin: point(),
      position: point(x, lane - offset, floor + rest + 0.24 * m.lift - feed),
      angle: 0,
      shapes: material,
    },
  ];
}
