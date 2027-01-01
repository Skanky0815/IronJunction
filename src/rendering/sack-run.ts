import { box, tube, surface } from './platform-primitives';
import { bench } from './fish-life';
import { phase } from './forwarding-life';
import { carryingSack } from './freight-sacks';
import { handTruck, truckLoader, truckTilt } from './milk-truck';
import {
  point,
  transform,
  type PlacedPart,
  type Vec3,
} from './modular/assembly';

const half = 16;
const quarter = Math.PI / 2;
const step = (u: number) => phase(u, 3.15, 4.7) - phase(u, 11.3, 12.85);
function path(t: number, start: Vec3, length: number) {
  const u = t % half;
  const sign = t < half ? 1 : -1;
  const travel = Math.max(0, Math.min(1, (u - 4.7) / 6.6));
  const distance = length * (t < half ? travel : 1 - travel);
  const angle = sign * quarter * step(u);
  return {
    angle,
    position: transform(point(distance, 0), start, 0),
    distance: -length * (travel + (sign < 0 ? 1 : 0)),
  };
}
function item(
  id: string,
  position: Vec3,
  shapes: PlacedPart['shapes'],
  angle = 0,
): PlacedPart {
  return { id: 'bags:' + id, position, shapes, origin: point(), angle };
}
function load(kind: 'grain' | 'potatoes') {
  const sack = carryingSack(0, 0, 0, kind).map((s) => ({
    ...s,
    points: s.points.map((p) => point(p.x * 0.68, p.y * 0.78, p.z)),
  }));
  const bundle = [
    ...sack,
    ...sack.map((s) => ({
      ...s,
      points: s.points.map((p) => point(p.x, p.y, p.z + 0.34)),
    })),
  ];
  const tilt = (a: number) => {
    const at = truckTilt(a);
    return bundle.map((s) => ({
      ...s,
      points: s.points.map((p) => at(p.x, p.y - 0.31, p.z + 0.028)),
    }));
  };
  return { bundle, tilt, tipped: tilt(0.38) };
}
function helper(u: number, at: Vec3, id: string) {
  const rest = phase(u, 3, 4) + phase(-u, 0, 2);
  const lift = truckLoader(Math.max(0, Math.min(6, u)), 0, 0.81, rest);
  const place = (p: Vec3) => transform(point(p.x, p.y - 2.67, p.z), at, 0);
  return {
    center: place(lift.center),
    angle: lift.angle,
    parts: lift.parts.map((p) => ({
      ...p,
      id: id + p.id,
      position: place(p.position),
    })),
  };
}
function run(t: number, start: Vec3, end: Vec3, bags: ReturnType<typeof load>) {
  const pathAt = path(t, start, end.x - start.x);
  const a = helper(t > half ? t - 2 * half : t, start, 'packer:');
  const b = helper(half - t, end, 'receiver:');
  const u = t % half;
  const tilt =
    (t < half ? 0.38 : 0.22) * (phase(u, 2.88, 3.55) - phase(u, 12, 12.9));
  const parts = [...handTruck(pathAt, truckTilt(tilt)), ...a.parts, ...b.parts];
  if (t < 2.38) parts.push(item('load', a.center, bags.bundle, a.angle));
  else if (t < half - 2.38)
    parts.push(
      item(
        'load',
        pathAt.position,
        tilt === 0.38 ? bags.tipped : bags.tilt(tilt),
        pathAt.angle,
      ),
    );
  else if (t <= half) parts.push(item('load', b.center, bags.bundle, b.angle));
  else
    parts.push(
      item('load', transform(point(0, -1.22, 0.81), end, 0), bags.bundle),
    );
  return parts;
}
function hopper(start: Vec3) {
  const wood = 0x875e3c;
  const ring = (r: number, z: number) =>
    [-1, 1].flatMap((x) => [
      point(r * x, -1.34 - x * r, z),
      point(r * x, -1.34 + x * r, z),
    ]);
  const top = ring(0.33, 2.1),
    bottom = ring(0.07, 1.66);
  const frame = [
    ...[-1, 1].map((s) =>
      box(0.36 * s - 0.03, -1.42, 0.81, 0.06, 0.12, 1.29, wood, 'timber'),
    ),
    ...top.map((p, i) =>
      surface(
        [p, top[(i + 1) % 4], bottom[(i + 1) % 4], bottom[i]],
        wood,
        'timber',
      ),
    ),
    surface(top, 0xc79955),
    box(-0.07, -1.41, 1.59, 0.14, 0.14, 0.07, 0x423e38, 'iron'),
  ];
  return item('hopper', start, frame);
}
function refill(t: number, bags: ReturnType<typeof load>, start: Vec3) {
  if (t < 21) return [];
  const h = 0.22 + 0.46 * phase(t, 21, 29);
  const filling = bags.bundle.map((s) => ({
    ...s,
    points: s.points.map((p) => point(p.x, p.y, (p.z * h) / 0.68)),
  }));
  const parts = [
    item('next', transform(point(0, -1.22, 0.81), start, 0), filling),
  ];
  if (t < 29)
    parts.push(
      item('grain', start, [
        tube(point(0, -1.34, 1.6), point(0, -1.3, 0.81 + h), 0.038, 0xd3ac68),
      ]),
    );
  return parts;
}
function sackRun(
  key: string,
  start: Vec3,
  length: number,
  kind: 'grain' | 'potatoes',
) {
  const end = transform(point(length, 0), start, 0);
  const bags = load(kind);
  const tables = [start, end].map((p, i) =>
    item('bench' + i, transform(point(0, -1.39), p, 0), bench(0.84)),
  );
  if (kind === 'grain') tables.push(hopper(start));
  return {
    key,
    period: half * 2,
    radius: length / 2 + 2,
    center: transform(point(length / 2, -0.4, -start.z), start, 0),
    idle: () => [
      ...tables,
      ...handTruck(path(0, start, length), truckTilt(0), true),
    ],
    moving: (t: number) => [
      ...tables,
      ...run(t, start, end, bags),
      ...(kind === 'grain' ? refill(t, bags, start) : []),
    ],
  };
}
export const potatoRun = sackRun(
  'kartoffelkarre',
  point(-36.9, -26.98, 0.8),
  3.45,
  'potatoes',
);
export const grainRun = sackRun('getreide', point(), 9.6, 'grain');

export const yardBags = sackRun(
  'hofkarre',
  point(221, 81, 0.038),
  6,
  'potatoes',
);
