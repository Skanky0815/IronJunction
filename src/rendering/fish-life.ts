import { fishBasket } from './fish-basket';
import { reachingPose } from './gang-poses';
import {
  point,
  transform,
  type PlacedPart,
  type Vec3,
} from './modular/assembly';
import { placedPersonnel } from './personnel-model';
import { brakemanPose } from './personnel-poses';
import { box, surface } from './platform-primitives';

export const FISH_PERIOD = 12;
export const FISH_TABLE = point(-95, -50.25);
const floor = 0.78;
const top = 0.81;
const lane = -50.08;
const start = -96.6;
const distance = 4;
const quarter = Math.PI / 2;

function part(
  id: string,
  position: Vec3,
  shapes: PlacedPart['shapes'],
  angle = 0,
): PlacedPart {
  return { id: 'fish:' + id, position, shapes, origin: point(), angle };
}

export function bench(length: number) {
  const end = length / 2;
  return [
    box(-end, -0.39, top - 0.07, length, 0.78, 0.07, 0xab8961, 'sawmillBoard'),
    box(-end, -0.04, 0.22, length, 0.08, 0.09, 0x805a3b, 'timber'),
    ...[-1, 1].flatMap((side) => {
      const x = side * (end - 0.1) - 0.045;
      return [
        box(x, -0.36, 0.63, 0.09, 0.72, 0.11, 0x926847, 'timber'),
        ...[-0.34, 0.25].map((y) =>
          box(x, y, 0, 0.09, 0.09, 0.63, 0x755339, 'timber'),
        ),
      ];
    }),
  ];
}

const tables = [
  part('platform', point(-98.6, -50.55), [
    box(0, 0, 0, 7.3, 0.99, floor, 0xa49884, 'platformStone'),
  ]),
  part('sorting', point(-97.6, lane, floor), bench(1.46)),
  part('dispatch', point(-92.02, lane, floor), bench(0.65)),
];

export const tray = [
  box(-0.31, -0.2, 0, 0.62, 0.4, 0.04, 0x977448, 'cargoWood'),
  ...[-1, 1].flatMap((s) => [
    box(-0.31, s * 0.18 - 0.02, 0.04, 0.62, 0.04, 0.15, 0xbd9764, 'cargoWood'),
    box(s * 0.29 - 0.02, -0.16, 0.04, 0.04, 0.32, 0.15, 0x9a714c, 'timber'),
  ]),
];

function herring(y: number, direction: number) {
  const at = (x: number, dy: number, z = 0.18) =>
    point(direction * x, y + direction * dy, z);
  const nose = at(0.23, 0);
  const tail = at(-0.13, 0);
  const ridge = at(0.08, 0, 0.227);
  return [
    surface([tail, at(0.08, -0.046), ridge], 0x536e76),
    surface([ridge, at(0.08, -0.046), nose], 0x47616d),
    surface([ridge, nose, at(0.08, 0.045)], 0xe7eeed),
    surface([tail, ridge, at(0.08, 0.045)], 0xb9ccc9),
    surface([at(-0.23, -0.04), tail, at(-0.23, 0.04)], 0x5b797c),
  ];
}

const catchTray = [
  ...tray,
  box(-0.27, -0.16, 0.04, 0.54, 0.32, 0.14, 0xd3e3e3),
  ...herring(-0.1, 1),
  ...herring(0, -1),
  ...herring(0.1, 1),
];

const basket = part(
  'basket',
  point(-97.94, lane, floor + top),
  fishBasket('catch', point()).shapes,
);

function sortingPose() {
  const pose = reachingPose();
  for (const hand of pose.hands) hand.z = 1.24;
  return placedPersonnel('brakeman', point(), 0, pose);
}

const sorter = sortingPose();
const sortedFish = herring(0, 1);

function sorting(time: number) {
  const origin = point(-97.65, lane - 0.63, floor);
  const phase = (time * 6 * Math.PI) / FISH_PERIOD;
  const angle = quarter + 0.5 * Math.cos(phase);
  const worker = sorter.map((p) => ({
    ...p,
    id: 'fish:sort:' + p.id,
    position: transform(p.position, origin, angle),
    angle: p.angle + angle,
  }));
  if (Math.sin(phase) <= 0) return worker;
  const hands = transform(point(0.58, 0, 1.04), origin, angle);
  return [...worker, part('sorting-fish', hands, sortedFish, angle + quarter)];
}

function stride(phase: number, lower = 0, walking = true, free = false) {
  const pose = brakemanPose();
  for (const i of [0, 1]) {
    const s = i ? 1 : -1;
    const step = s * Math.sin(phase);
    const lift = walking ? Math.max(0, s * Math.cos(phase)) : 0;
    pose.feet[i] = point(0.23 * step, s * 0.11, 0.08 * lift);
    pose.knees[i] = point(0.12 * step + 0.12 * lift, s * 0.11, 0.49);
    if (free) {
      pose.hands[i] = point(0.12 - 0.18 * step, s * 0.25, 0.83);
      pose.elbows[i] = point(-0.09 - 0.08 * step, s * 0.24, 1.08);
      continue;
    }
    pose.hands[i] = point(0.44 + lower, s * 0.33, 1.07 - lower);
    pose.elbows[i] = point(0.16 + lower, s * 0.32, 1.04 - lower * 0.65);
  }
  pose.shoulder.x += lower;
  pose.head.x += lower;
  pose.shoulder.z -= lower * 0.65;
  pose.head.z -= lower * 0.65;
  return placedPersonnel('brakeman', point(), 0, pose);
}

const steps = new Map<number, PlacedPart[]>();

function porter(
  at: Vec3,
  angle: number,
  walk: number,
  lift: number,
  free = false,
) {
  const walking = walk > 0 && walk < 1;
  const frame = walking
    ? Math.round(walk * 64) % 16
    : 16 + Math.round((1 - lift) * 4);
  const key = frame + (free ? 32 : 0);
  if (!steps.has(key)) {
    const pose = walking
      ? stride((frame * Math.PI) / 8, 0, true, free)
      : stride(0, (frame - 16) * 0.035, false, free);
    steps.set(key, pose);
  }
  return steps.get(key)!.map((p) => ({
    ...p,
    id: 'fish:porter:' + p.id,
    position: transform(p.position, at, angle),
    angle: p.angle + angle,
  }));
}

function ease(t: number) {
  const u = Math.max(0, Math.min(1, t));
  return u * u * (3 - 2 * u);
}

export function carryTray(
  time: number,
  origin: Vec3,
  cargo: PlacedPart['shapes'],
  returns = true,
) {
  const outward = time < FISH_PERIOD / 2;
  const t = time % (FISH_PERIOD / 2);
  const walk = Math.max(0, Math.min(1, (t - 1.5) / 4));
  const x = origin.x + distance * (outward ? walk : 1 - walk);
  const at = point(x, origin.y, origin.z);
  const angle = Math.PI * ((outward ? 1 : 0) - ease(t - 0.5));
  const lift = ease(t * 2) - ease((t - 5.5) * 2);
  const grip = point(0.58 - lift * 0.14, 0, top + lift * 0.14);
  const pos = transform(grip, at, angle);
  if (!outward && !returns) {
    const parked = point(origin.x + distance + 0.58, origin.y, origin.z + top);
    return [
      ...porter(at, angle, walk, 1, true),
      part('crate', parked, cargo, quarter),
    ];
  }
  return [
    ...porter(at, angle, walk, lift),
    part('crate', pos, outward ? cargo : tray, angle + quarter),
  ];
}

export function fishRest(): PlacedPart[] {
  return tables;
}

export function fishLife(time: number): PlacedPart[] {
  const t = time % FISH_PERIOD;
  return [
    ...tables,
    basket,
    ...sorting(t),
    ...carryTray(t, point(start, lane, floor), catchTray),
  ];
}
