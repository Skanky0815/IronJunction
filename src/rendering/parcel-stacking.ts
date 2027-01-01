import {
  CART_PARCEL,
  cartDelivery,
  parkedCart,
  phase,
  upright,
} from './forwarding-life';
import { liftingPose } from './milk-truck';
import { jacket } from './loading-posture';
import { point, transform, type PlacedPart } from './modular/assembly';
import { box } from './platform-primitives';
import { placedPersonnel } from './personnel-model';

const quarter = Math.PI / 2;
const foot = point(-7.82, 4.4);
const trip = 24;
const direction = (i: number) => (i % 2 ? -quarter : quarter);
const height = (i: number) => (i < 2 ? 0 : 0.75);
function packageAt(i: number, a: number, z: number): PlacedPart {
  return {
    id: 'stack:crate:' + i,
    angle: a - quarter,
    origin: point(),
    shapes: upright,
    position: transform(point(0.82, 0, z - 0.028), foot, a),
  };
}
const stock = Array.from({ length: 4 }, (_, i) =>
  packageAt(i, direction(i), height(i)),
);
function placement(t: number, i: number) {
  const turn = phase(t, 15.7, 17.4);
  const pivot = turn - phase(t, 19.1, 20.7);
  const angle = direction(i) * pivot;
  const raise = phase(t, 14.55, 15.7);
  const lowered = phase(t, 17.4, 18.55);
  const z = 0.83 * raise - (0.83 - height(i)) * lowered;
  const hold = phase(t, 13.55, 14.55) - phase(t, 18.55, 19.1);
  return { angle, z, hold, pivot };
}
function receiver(t: number, i: number) {
  const { angle, z, hold, pivot } = placement(t, i);
  const bend = hold * Math.max(0, 1 - z / 0.75);
  const pose = liftingPose(
    0.13 + 0.38 * hold,
    0.84 + hold * (z - 0.28),
    bend,
    pivot,
  );
  const parts = placedPersonnel('brakeman', foot, angle, pose);
  for (const p of parts) {
    p.id = 'stack:worker:' + p.id;
    if (p.id.endsWith(':torso')) p.shapes = jacket(pose, 'brakeman');
  }
  return parts;
}
const resting = receiver(0, 0);
function cycle(t: number, i: number, cart: PlacedPart[]) {
  const parts = cart.slice();
  if (t >= 14.55) {
    const { angle, z } = placement(t, i);
    const slot = parts.findIndex((p) => p.id === CART_PARCEL);
    parts[slot] = t < 18.55 ? packageAt(i, angle, z) : stock[i];
  }
  const worker = t < 13.55 || t >= 20.7 ? resting : receiver(t, i);
  return [...parts, ...worker, ...stock.slice(0, i)];
}
function landing(pickup: number, outbound: boolean) {
  const apron: PlacedPart = {
    id: 'stack:yard',
    angle: 0,
    origin: point(),
    position: point(),
    shapes: [box(-10.2, 0, -0.037, 12.5, 6.3, 0.036, 0x94897c, 'paving')],
  };

  return outbound ? [apron, platform(pickup)] : [apron];
}
function platform(pickup: number): PlacedPart {
  return {
    id: 'stack:platform',
    angle: 0,
    origin: point(),
    position: point(),
    shapes: [
      box(-1, 0, 0, 2, 1.58, pickup - 0.09, 0x975e43, 'hutBrick'),
      box(-1.04, 0, pickup - 0.09, 2.08, 1.6, 0.09, 0x887356, 'platformWood'),
    ],
  };
}
function cartStack(key: string, pickup: number, outbound = false) {
  const ground = landing(pickup, outbound);
  const park = parkedCart(point());
  const trips = new Map<number, PlacedPart[]>();
  const period = trip * stock.length;
  return {
    key,
    period,
    center: point(-3.5, 3.45),
    radius: 9,
    idle: () => [...ground, ...park],
    moving: (time: number) => {
      const t = (outbound ? period - (time % period) - 1 / 16 : time) % period;
      const frame = t % trip;
      if (!trips.has(frame))
        trips.set(frame, cartDelivery(frame, point(), pickup));
      return [
        ...ground,
        ...cycle(frame, Math.floor(t / trip), trips.get(frame)!),
      ];
    },
  };
}

export const shedCart = cartStack('sackkarre', 1.1 - 0.038);
export const rampCart = cartStack('gueterrampe', 0.76, true);
