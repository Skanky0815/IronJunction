import { isRampFreight, rampUnit } from './ramp-freight';
import { milkTruck } from './milk-truck';
import { isDairy, dairyUnit } from './cold-freight';
import { carryingSack, sackFor } from './freight-sacks';
import { CRATE_SIZES, freightCrate } from './luggage-crate';
import {
  point,
  transform,
  type Vec3,
  type PlacedPart,
} from './modular/assembly';
import { placedPersonnel } from './personnel-model';
import { brakemanPose } from './personnel-poses';
import { expressParcel, parcel } from './cargo-parcel';
import { fishBasket } from './fish-basket';
import { box, tube } from './platform-primitives';
import type { Commodity } from '../shared/economy-types';

const gap = 1.28;
const reach = gap / 2;
const y = 2.27;
const doorClearance = 0.39;
const cartAt = (dairy: boolean) =>
  point(gap, y + reach + (dairy ? doorClearance : 0), 0.73);
const quarter = Math.PI / 2;

export function rampCart(dairy = false): PlacedPart {
  const wood = 0x97683f,
    iron = 0x313336;
  const shapes = Array.from({ length: 5 }, (_, i) =>
    box(-0.45 + i * 0.18, -0.36, -0.06, 0.175, 0.72, 0.06, wood, 'timber'),
  );
  const frame = [-1, 1].flatMap((side) => {
    const at = (x: number, d: number, z: number) => point(x, side * d, z);
    return [
      box(-0.46, side * 0.28 - 0.03, -0.14, 0.94, 0.06, 0.08, iron),
      tube(at(0, 0.28, -0.42), at(0, 0.28, -0.12), 0.04, iron),
      tube(at(-0.38, 0.28, -0.73), at(-0.38, 0.28, -0.12), 0.03, iron),
      tube(at(0.42, 0.28, -0.1), at(0.85, 0.28, 0.15), 0.03, wood),
      tube(at(0, 0.33, -0.42), at(0, 0.39, -0.42), 0.31, iron),
      tube(at(0, 0.32, -0.42), at(0, 0.4, -0.42), 0.265, wood, 'timber'),
    ];
  });
  return {
    id: 'ramp:cart',
    position: cartAt(dairy),
    origin: point(),
    angle: 0,
    shapes: [...shapes, ...frame],
  };
}

function phase(t: number, start: number, end: number) {
  const u = Math.min(1, Math.max(0, (t - start) / (end - start)));
  return u * u * (3 - 2 * u);
}

function carrier(
  position: Vec3,
  angle: number,
  grip: number,
  height: number,
  width: number,
  step: number,
) {
  const pose = brakemanPose();
  const x = 0.35 + (reach - 0.35) * grip;
  const h = 0.92 + (height - 0.92) * grip;
  const bend = Math.max(0, 1.02 - h);
  pose.hip.z -= bend * 0.49;
  pose.shoulder.z -= bend * 0.8;
  pose.head.z -= bend * 0.8;
  pose.shoulder.x += 0.08 * grip + bend * 0.62;
  pose.head.x += 0.08 * grip + bend * 0.62;
  for (const i of [0, 1]) {
    const side = i === 0 ? -1 : 1;
    pose.hands[i] = point(x, side * (0.17 + (width - 0.17) * grip), h);
    const elbow = (h + pose.shoulder.z) / 2 - 0.16;
    pose.elbows[i] = point(x * 0.51, side * 0.32, elbow);
    const lift = Math.max(0, side * Math.sin(step * 2 * Math.PI)) * 0.075;
    pose.feet[i].z = lift;
    pose.knees[i].x += lift + bend * 0.38;
  }
  return placedPersonnel('brakeman', position, angle, pose);
}

function shipment(
  commodity: Commodity,
  position: Vec3,
  angle: number,
): PlacedPart {
  const shapes = carriedGoods(commodity);
  return {
    id: 'ramp:shipment',
    origin: point(),
    position,
    angle: angle + quarter,
    shapes,
  };
}

export function handoff(
  commodity: Commodity,
  elapsed: number,
  z: number,
  ramp: boolean,
  loading: boolean,
) {
  if (commodity === 'Rohmilch') return milkTruck(elapsed, z, loading);
  const cart = cartAt(isDairy(commodity));
  const motion = movement(commodity, elapsed, z, ramp, loading);
  const parts = pair(motion);
  const { u, from, to, first, second, h } = motion;
  const angle = u >= 0.8 ? -quarter : u < 0.45 ? from : to - Math.PI;
  const pos =
    u >= 0.8
      ? point(cart.x, cart.y, z + cart.z)
      : transform(
          point(reach, 0, h),
          u < 0.45 ? first : second,
          u < 0.45 ? from : to,
        );
  parts.push(shipment(commodity, pos, angle));
  return parts;
}

function movement(
  commodity: Commodity,
  elapsed: number,
  z: number,
  ramp: boolean,
  loading: boolean,
) {
  const t = (elapsed % 4.8) / 4.8;
  const u = loading ? 1 - t : t;

  const a = phase(u, 0.09, 0.4) - phase(u, 0.6, 0.96);
  const b = phase(u, 0.5, 0.8) - phase(u, 0.86, 1);
  const dairy = isDairy(commodity);
  const back = dairy
    ? doorClearance * (phase(u, 0.08, 0.23) - phase(u, 0.68, 0.92))
    : 0.21 * (phase(u, 0.07, 0.17) - phase(u, 0.32, 0.4));
  const first = point(0, y + back, z),
    second = point(gap, y + (dairy ? doorClearance : 0), z);
  const from =
      quarter * ((dairy ? phase(u, 0.22, 0.4) - phase(u, 0.51, 0.69) : a) - 1),
    to = Math.PI - quarter * b;
  const h = transferHeight(commodity, ramp, u);
  const offset = Math.min(gripOffset(commodity), 1.56 - h);
  const width = gripWidth(commodity);
  return { first, second, from, to, u, h, width, offset, a, b };
}

function transferHeight(commodity: Commodity, ramp: boolean, u: number) {
  const take = ramp ? 0.98 : 1.47;
  const pass = 0.96;
  return (
    pass +
    (take - pass) * (1 - phase(u, 0.09, 0.4)) -
    (pass - cartAt(isDairy(commodity)).z) * phase(u, 0.53, 0.8)
  );
}

function gripOffset(commodity: Commodity) {
  return commodity === 'Käse'
    ? 0.11
    : commodity === 'Seefisch'
      ? 0.29
      : sackFor(commodity)
        ? 0.1
        : 0.13;
}

function pair(m: ReturnType<typeof movement>) {
  const { first, second, from, to, u, h, width, offset, a, b } = m;
  const parts = [
    ...carrier(
      first,
      from,
      phase(u, 0, 0.08) - phase(u, 0.45, 0.58),
      h + offset,
      width,
      a,
    ),
    ...carrier(
      second,
      to,
      phase(u, 0.32, 0.45) - phase(u, 0.81, 0.88),
      h + offset - 0.09,
      width,
      b,
    ),
  ];
  return parts;
}

function carriedGoods(c: Commodity) {
  if (isRampFreight(c)) return rampUnit(c);
  if (isDairy(c)) return dairyUnit(c);
  const sack = sackFor(c);
  if (sack) return carryingSack(0, 0, 0, sack);
  if (c === 'Stückgut') return freightCrate(-0.3, -0.225, 0, CRATE_SIZES.small);
  if (c === 'Seefisch') return fishBasket('basket', point()).shapes;
  return c === 'Expressgut'
    ? expressParcel(-0.325, -0.26, 0)
    : parcel(-0.325, -0.26, 0);
}

function gripWidth(c: Commodity) {
  if (isDairy(c)) return c === 'Trinkmilch' ? 0.3 : 0.225;
  if (sackFor(c)) return 0.32;
  if (c === 'Leere Stückgutkisten') return 0.365;
  if (c === 'Stückgut' || isRampFreight(c)) return 0.3;
  return c === 'Seefisch' ? 0.335 : 0.33;
}
