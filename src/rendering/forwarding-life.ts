import { handTruck, truckLoader, truckTilt } from './milk-truck';
import {
  point,
  transform,
  type Vec3,
  type PlacedPart,
} from './modular/assembly';
import { freightCrate, CRATE_SIZES } from './luggage-crate';
import { surface, tube } from './platform-primitives';

const floor = 0.038;
const base = point(312.7, 76.72, floor);
const run = 7;
const period = 24;
const quarter = Math.PI / 2;
const start = 2.67;
const end = 4.4;
export function phase(t: number, a: number, b: number) {
  const u = Math.min(1, Math.max(0, (t - a) / (b - a)));
  return u * u * (3 - 2 * u);
}
function route(t: number, base: Vec3) {
  const turn = phase(t, 5, 6.25) - phase(t, 20.5, 21.75);
  const lane = phase(t, 3.2, 5) - phase(t, 21.75, 23.5);
  const travel =
    Math.min(1, Math.max(0, (t - 6.25) / 6)) -
    Math.min(1, Math.max(0, (t - 14) / 6.5));
  const distance = run * travel;
  const y = (end - start) * lane;
  return {
    angle: -quarter * turn,
    distance: y - distance,
    position: transform(point(-distance, start + y), base, 0),
  };
}
type Tilt = ReturnType<typeof truckTilt>;
function freight(at: Tilt) {
  const c = (x: number, y: number, h: number) =>
    at(x * 0.215, -0.31 + y * 0.205, h + 0.028);
  const lid = (h: number) =>
    surface(
      [c(-1, -1, h), c(1, -1, h), c(1, 1, h), c(-1, 1, h)],
      0xb28b58,
      'cargoWood',
    );
  return [lid(0), lid(0.75), ...[-1, 1].flatMap((s) => sides(c, s))];
}
function sides(c: Tilt, s: number) {
  const y = s * 1.01;
  return [
    surface(
      [c(s, -1, 0), c(s, 1, 0), c(s, 1, 0.75), c(s, -1, 0.75)],
      0x947046,
      'cargoWood',
    ),
    surface(
      [c(-1, s, 0), c(1, s, 0), c(1, s, 0.75), c(-1, s, 0.75)],
      0xa6865e,
      'cargoWood',
    ),
    surface(
      [c(-0.4, y, 0.32), c(0.4, y, 0.32), c(0.4, y, 0.46), c(-0.4, y, 0.46)],
      0xd6c8a9,
    ),
    ...[0.09, 0.67].flatMap((h) => [
      tube(c(s, -1, h), c(s, 1, h), 0.022, 0x444441, 'iron'),
      tube(c(-1, s, h), c(1, s, h), 0.022, 0x444441, 'iron'),
    ]),
  ];
}
export const CART_PARCEL = 'g4:parcel';
export const upright = freight(truckTilt(0));
const tipped = freight(truckTilt(0.4));
function parcel(
  t: number,
  path: ReturnType<typeof route>,
  lift: ReturnType<typeof truckLoader>,
  tip: number,
  base: Vec3,
): PlacedPart {
  const common = { id: CART_PARCEL, origin: point(), shapes: upright };
  if (t < 2.38) {
    const position = transform(point(0, 0.31, -0.028), lift.center, lift.angle);
    return {
      ...common,
      position: transform(position, base, 0),
      angle: lift.angle,
    };
  }
  if (t >= 13.3) {
    const drop = point(-run, end, -0.028 * phase(t, 13.3, 13.8));
    const position = transform(drop, base, 0);
    return { ...common, position, angle: -quarter };
  }
  return {
    ...common,
    position: path.position,
    angle: path.angle,
    shapes: tip === 1 ? tipped : freight(truckTilt(0.4 * tip)),
  };
}
function staging(x: number, y: number, z: number): PlacedPart {
  return {
    id: 'g4:stack:' + x,
    position: point(x, y, z),
    origin: point(),
    angle: 0,
    shapes: freightCrate(0, 0, 0, CRATE_SIZES.medium),
  };
}
const crates = [
  staging(311.45, 77.63, 0.8),
  staging(313.65, 77.63, 0.8),
  staging(305.3, 80.03, floor),
];
function helper(p: PlacedPart, base: Vec3) {
  return {
    ...p,
    id: 'g4:helper:' + p.id,
    position: transform(p.position, base, 0),
  };
}
const waiting = truckLoader(6, 0, 0.8 - floor, 1);
function attendant(t: number, pickup: number) {
  if (t >= 6 && t < 23) return waiting;
  const rest = phase(t, 3, 4) - phase(t, 23, 24);
  return truckLoader(t, 0, pickup, rest);
}
export function cartDelivery(t: number, base: Vec3, pickup: number) {
  const path = route(t, base);
  const lift = attendant(t, pickup);
  const tip = phase(t, 2.88, 3.55) - phase(t, 12.25, 13.3);
  const empty = phase(t, 14, 14.7) - phase(t, 22.4, 23.3);
  const at = truckTilt(0.4 * tip + 0.25 * empty);
  return [
    ...handTruck(path, at),
    ...lift.parts.map((p) => helper(p, base)),
    parcel(t, path, lift, tip, base),
  ];
}
export function parkedCart(at: Vec3) {
  return handTruck(route(0, at), truckTilt(0), true);
}
export const yard = {
  key: 'ladehof',
  radius: 9,
  period,
  center: point(base.x - run / 2, base.y + 3.45),
  idle: () => [...crates, ...parkedCart(base)],
  moving: (t: number) => [...crates, ...cartDelivery(t, base, 0.8 - floor)],
};
