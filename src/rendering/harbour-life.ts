import { QUAY_LEVEL } from '../levels/quay';
import { bench, carryTray, FISH_PERIOD, tray } from './fish-life';
import { wicker } from './fish-basket';
import { freightSacks } from './freight-sacks';
import { readingPose, reachingPose } from './gang-poses';
import { elbow } from './loading-posture';
import { freightCrate, CRATE_SIZES } from './luggage-crate';
import {
  BOARD_CENTER,
  BOARD_PERIOD,
  boardLife,
  boardRest,
} from './mill-boards';
import {
  point,
  transform,
  type PlacedPart,
  type Vec3,
} from './modular/assembly';
import { placedPersonnel } from './personnel-model';
import { box, surface, tube } from './platform-primitives';

const food = point(-45, -26.55);
const wharf = point(85, -2.62);
const wood = point(-114, -27.08);
const foodStart = point(food.x - 2, food.y, 0.8);
const pierStart = point(wharf.x - 2, wharf.y, QUAY_LEVEL);
function part(
  id: string,
  position: Vec3,
  shapes: PlacedPart['shapes'],
  angle = 0,
): PlacedPart {
  return { id: 'dock:' + id, position, shapes, origin: point(), angle };
}
function tables(p: Vec3) {
  return [
    part('pickup', point(p.x - 0.58, p.y, p.z), bench(0.76)),
    part('drop', point(p.x + 4.58, p.y, p.z), bench(0.76)),
  ];
}
function potato(x: number, y: number, z: number, i: number) {
  const a = point(x - 0.062, y, z),
    b = point(x + 0.057, y, z);
  const c = point(x, y - 0.045, z),
    d = point(x, y + 0.046, z);
  const e = point(x + 0.012, y, z + 0.061);
  const skin = [0xc09251, 0xa5733e, 0xd5ab71][i % 3];
  return [
    surface([a, c, e], skin),
    surface([c, b, e], skin + 0x100b04),
    surface([b, d, e], skin),
    surface([d, a, e], skin - 0x201407),
  ];
}
const produce = [
  ...tray,
  box(-0.27, -0.16, 0.05, 0.54, 0.32, 0.1, 0x89603d),
  ...Array.from({ length: 15 }, (_, i) =>
    potato(
      ((i % 5) - 2) * 0.103,
      (Math.floor(i / 5) - 1) * 0.103,
      0.15,
      i + Math.floor(i / 5),
    ),
  ).flat(),
];
const basket = [
  ...wicker(),
  ...Array.from({ length: 11 }, (_, i) =>
    potato(
      Math.cos(i * 2.4) * 0.07 * Math.sqrt(i),
      Math.sin(i * 2.4) * 0.045 * Math.sqrt(i),
      0.37,
      i,
    ),
  ).flat(),
];
const storage = [
  ...tables(foodStart),
  part('sorting', point(food.x - 3.36, food.y, 0.8), bench(0.8)),
  part(
    'sacks',
    point(food.x + 3.68, food.y, 0.8),
    freightSacks(0, 0, 0, 'potatoes', 2),
  ),
];
const sortingAt = point(food.x - 2.97, food.y - 0.63, 0.8);
const handPotato = potato(0, 0, 0, 1);
function sorting(t: number) {
  const phase = Math.PI * t;
  const pose = reachingPose();
  const angle = Math.PI / 2 + 0.57 * Math.cos(phase);
  const h = 1.19 + 0.17 * Math.sin(phase) ** 2 + 0.09 * Math.cos(phase);
  for (const i of [0, 1]) {
    const s = i ? 1 : -1;
    pose.hands[i] = point(0.63, 0.075 * s, h);
    pose.elbows[i] = elbow(pose, s, pose.hands[i]);
  }
  const worker = placedPersonnel('brakeman', sortingAt, angle, pose);
  const item = transform(point(0.63, 0, h - 0.02), sortingAt, angle);
  if (Math.sin(phase) > 0) worker.push(part('potato', item, handPotato));
  return worker;
}
function repeatPose(period: number, pose: (time: number) => PlacedPart[]) {
  const cache = new Map<number, PlacedPart[]>();
  return (t: number) => {
    const index = Math.round((t % period) * 16);
    const saved = cache.get(index);
    if (saved) return saved;
    const parts = pose(index / 16);
    cache.set(index, parts);
    return parts;
  };
}
const sortPose = repeatPose(2, sorting);
const clerkPose = repeatPose(6, check);
const inbound = part('basket', point(food.x - 3.36, food.y, 1.61), basket);
const batches = Array.from({ length: 7 }, (_, i) =>
  i ? produce.slice(0, tray.length + 1 + 4 * Math.ceil((i * 15) / 6)) : tray,
);
function foodLife(t: number) {
  const at = t % FISH_PERIOD;
  const parts = [
    ...storage,
    inbound,
    ...sortPose(at),
    ...carryTray(at, foodStart, produce, false),
  ];
  if (at > 0.85) {
    const count = Math.floor((at + 1) / 2);
    parts.push(
      part(
        'next',
        point(food.x - 2.58, food.y, 1.61),
        batches[count],
        Math.PI / 2,
      ),
    );
  }
  return parts;
}
const crate = freightCrate(-0.3, -0.225, 0, CRATE_SIZES.small);
const manifest = [
  box(0.18, -0.16, 1.09, 0.35, 0.32, 0.026, 0x63482e, 'timber'),
  box(0.2, -0.14, 1.116, 0.31, 0.28, 0.005, 0xeee1bb),
  ...Array.from({ length: 5 }, (_, i) =>
    box(0.27 + i * 0.04, -0.105, 1.122, 0.008, 0.19, 0.003, 0x6f6755),
  ),
];
const pier = [
  ...tables(pierStart),
  part(
    'stack',
    point(wharf.x - 3.65, wharf.y, QUAY_LEVEL),
    freightCrate(-0.425, -0.31, 0, CRATE_SIZES.medium),
  ),
];
function check(t: number) {
  return checkManifest(t, point(wharf.x + 3.54, wharf.y, QUAY_LEVEL));
}
export function checkManifest(t: number, origin: Vec3) {
  const pose = readingPose();
  const look = Math.max(0, Math.cos(((t - 5) * Math.PI) / 3));
  const angle = Math.PI - 0.24 * (1 - look);
  const pencil = point(
    0.28 + (0.12 * (t % 3)) / 3,
    0.04 + 0.058 * Math.sin(t * 2 * Math.PI),
    1.125 + 0.09 * look,
  );
  pose.head = point(0.18 - 0.095 * look, 0, 1.58 + 0.065 * look);
  pose.hands[0] = point(0.31, -0.17, 1.105);
  pose.hands[1] = point(pencil.x - 0.02, pencil.y + 0.04, pencil.z + 0.055);
  pose.elbows[1] = elbow(pose, 1, pose.hands[1]);
  const pen = tube(
    pencil,
    point(pencil.x - 0.05, pencil.y + 0.09, pencil.z + 0.14),
    0.012,
    0x35291e,
  );
  return [
    ...placedPersonnel('brakeman', origin, angle, pose),
    part('list', origin, manifest, angle),
    part('pen', origin, [pen], angle),
  ];
}
function freightLife(t: number) {
  return [
    ...pier,
    ...clerkPose(t),
    ...carryTray(t % FISH_PERIOD, pierStart, crate, false),
  ];
}
function timber(parts: PlacedPart[]) {
  return parts.map((p) => ({
    ...p,
    position: point(
      wood.x + p.position.x - BOARD_CENTER.x,
      wood.y + p.position.y - BOARD_CENTER.y,
      0.8 + p.position.z - 0.017,
    ),
  }));
}
function sortStation(parts: PlacedPart[]) {
  return parts.map((p) => ({
    ...p,
    position: point(
      p.position.x - food.x + 3.36,
      p.position.y - food.y,
      p.position.z - 0.8,
    ),
  }));
}
const farmTable = sortStation([storage[2]]);
export const farmSort = {
  key: 'landrampe',
  center: point(),
  radius: 4,
  period: 2,
  idle: () => farmTable,
  moving: (t: number) => [
    ...farmTable,
    ...sortStation([inbound, ...sortPose(t)]),
  ],
};
export const docks = {
  timber: {
    key: 'holz',
    radius: 19,
    center: wood,
    period: BOARD_PERIOD,
    moving: (t: number) => timber(boardLife(t)),
    idle: () => timber(boardRest()),
  },
  food: {
    key: 'kartoffeln',
    radius: 7,
    center: food,
    period: FISH_PERIOD,
    moving: foodLife,
    idle: () => storage,
  },
  quay: {
    key: 'kisten',
    radius: 7,
    center: wharf,
    period: FISH_PERIOD,
    moving: freightLife,
    idle: () => pier,
  },
};
