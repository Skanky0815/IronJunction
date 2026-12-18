import { rampBanks, MEADOW_NORTH } from './westhafen-ramps';
import { streetLevel } from './westhafen-underpass';
import { WESTHAFEN_ROAD_BRIDGE } from './westhafen-sites';
import { Y, YARD_DEPTH } from '../test-levels/westhafen-layout';
import type { Network, Point } from '../shared/types';

export const ease = (t: number) => {
  const a = Math.min(1, Math.max(0, t));
  return a * a * (3 - 2 * a);
};
const mound = (x: number, y: number) => Math.max(0, 1 - x * x - y * y) ** 2;

function roadDistance(x: number, y: number) {
  const north = y < 0;
  const r = north ? 22 : 17;
  const v = north ? -y - 30 : y - 17.5;
  if (x < -r) return Math.abs(v - r);
  return v < 0 ? Math.abs(x) : Math.abs(Math.hypot(x + r, v) - r);
}

function eastRoadDistance(x: number, y: number) {
  if (y < 17.5) return Math.hypot(x, y - 17.5);
  if (x < 14) return Math.abs(Math.hypot(x - 14, y - 17.5) - 14);
  if (x < 53) return Math.abs(y - 31.5);
  return y < 38.5
    ? Math.abs(Math.hypot(x - 53, y - 38.5) - 7)
    : Math.abs(x - 60);
}

function stationHeight(p: Point, x: number, y: number) {
  const edge =
    ease((p.x + 320) / 90) * ease((970 - p.x) / 100) * ease((4 - p.y) / 10);
  const back = ease((p.y - MEADOW_NORTH) / 38);
  const plateau = 6.025 * edge * back;
  const verge = ease((roadDistance(x, y) - 4.5) / 12);
  const grade = x <= -87 ? 6.025 : Math.max(0, streetLevel(x, y) - 0.07);
  const hills =
    1.6 * mound((x + 120) / 43, (y + 145) / 34) +
    1.4 * mound((x + 63) / 51, (y + 147) / 39) +
    1.2 * mound((x - 47) / 55, (y + 78) / 27) +
    1.4 * mound((x - 103) / 70, (y + 46) / 50);
  return Math.max(
    0.012,
    Math.min(plateau, grade) * (1 - verge) + (plateau + hills * back) * verge,
  );
}

function bankHeight(p: Point) {
  const x = p.x - WESTHAFEN_ROAD_BRIDGE.x,
    y = p.y - WESTHAFEN_ROAD_BRIDGE.y;
  const clearance =
    x < -110
      ? 1
      : ease((Math.min(roadDistance(x, y), eastRoadDistance(x, y)) - 4.5) / 12);
  const garden =
    ease((p.y - 11) / 4) *
    (1 - ease((p.y - 34) / 8)) *
    (1 - ease((p.x + 84) / 10)) *
    ease((p.x + 130) / 10);
  const ridge = Math.max(approachFill(p), garden * (YARD_DEPTH + 0.03));
  const hills =
    3.7 * mound((x - 34) / 48, (y - 25) / 22) +
    2.4 * mound((x + 17) / 17, (y - 19) / 16);
  const south = 0.012 + clearance * Math.max(ridge, hills);
  return y < 0 ? Math.max(south, stationHeight(p, x, y)) : south;
}

function approachFill({ x, y }: Point) {
  const west = ease((x + 220) / 98);
  const shoulder = Y.p2 + 5 + 23 * west * (1 - ease((x + 118) / 68));
  const width =
    17 + 2.5 * Math.sin(x / 24) - 8 * west * (1 - ease((x + 118) / 68));
  const south = 1 - ease((y - shoulder) / width);
  const north = ease((y + 20) / 18);
  const station = ease((x + 116) / 42) * (1 - ease((x - 562) / 38));
  return (YARD_DEPTH + 0.03) * north * south * (1 - station);
}

const cache = new WeakMap<Network, ReturnType<typeof rampBanks>>();
export function westhafenBanks(n: Network) {
  let banks = cache.get(n);
  if (!banks) {
    banks = rampBanks(n, bankHeight);
    cache.set(n, banks);
  }
  return banks;
}
