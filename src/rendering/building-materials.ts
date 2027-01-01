import { point as p, type PlacedPart } from './modular/assembly';
import { freightPart } from './transfer-gantry';
import { box, tube, surface } from './platform-primitives';
import { haul, ramp, tilted } from './gravel-haul';
import { freightBarrow } from './gravel-life';
import { shovelSite, shovelParts } from './bulk-shoveling';
import { mound } from './bulk-unloading';
import { rockOf } from './bulk-surface';
import { placedPersonnel } from './personnel-model';
import { reachingPose } from './gang-poses';
import { elbow } from './loading-posture';
import type { Vehicle } from '../shared/types';

const wood = 0x886447;
const metal = 0x464d4b;
const sides = [-1, 1];
type Stone = 'gravel' | 'limestone';
function stock(load: Stone) {
  return {
    heap: Array.from({ length: 13 }, (_, i) =>
      mound(load, 0.65 + i * 0.06, 0.48 + i * 0.033, 0.1 + i * 0.064),
    ),
    cart: mound(load, 0.37, 0.25, 0.15).map((s) => ({
      ...s,
      points: s.points.map((q) => p(q.x, q.y, q.z + 0.69)),
    })),
  };
}
const piles = { gravel: stock('gravel'), limestone: stock('limestone') };
const bay = [
  ...sides.flatMap((s) => [
    box(-1.6, s * 1.04 - 0.045, 0, 2.1, 0.09, 0.77, wood, 'timber'),
    ...[-1.42, 0.28].map((x) =>
      box(x, s * 1.13 - 0.04, 0, 0.1, 0.1, 0.9, metal),
    ),
  ]),
  box(-1.64, -1.08, 0, 0.1, 2.16, 0.77, wood, 'timber'),
];
function pour(load: Stone, t: number) {
  const color = rockOf(load).color;
  return Array.from({ length: 12 }, (_, i) => {
    const u = Math.max(0, Math.min(0.39, t - 30.8 - i * 0.071));
    const a = p(-0.74 - u * 1.45, 0.13 * Math.sin(i * 4), 0.72 - 4.9 * u * u);
    return tube(a, p(a.x - 0.07, a.y, a.z), 0.042, color);
  });
}
function stoneTrip(load: Stone, time: number, share: number, x: number) {
  const t = 20 + Math.min(24, Math.max(0, time - 2));
  const m = haul(t);
  const at = p(x - m.distance, 2.74);
  const parts = freightBarrow(t, at, m.lift);
  const tip = ramp((t - 30.8) / 1.2);
  if (time > 0.3 && tip < 1) {
    const cargo = tilted(piles[load].cart, m.angle);
    parts.push(
      freightPart(
        'cartload',
        p(at.x, at.y, -0.23 * (1 - ramp(time / 1.65) + tip)),
        cargo,
      ),
    );
  }
  if (t > 30.8 && t < 32.1) parts.push(freightPart('pour', at, pour(load, t)));
  const dest = p(x - 8.6, 2.74);
  parts.push(freightPart('bay', dest, bay));
  if (share > 0)
    parts.push(
      freightPart('stone', dest, piles[load].heap[Math.round(share * 12)]),
    );
  return parts;
}
export function stoneUnloading(
  v: Vehicle,
  side: number,
  rail: number,
  time: number,
  share: number,
  moving: boolean,
) {
  const site = shovelSite(v, side, rail);
  if (!site || !side) return [];
  const load = v.cargo === 'Schotter' ? 'gravel' : 'limestone';
  const x = site.base.x + 0.26;
  const t = moving ? Math.max(0, time) % 26 : 0;
  const parts = stoneTrip(load, t, share, x);
  if (moving) parts.push(...shovelParts(site, time));
  if ((t > 3 && t < 23) || !moving)
    parts.push(
      freightPart('loose', p(x, 2.3), piles[load].heap[Math.round(share * 3)]),
    );
  return parts;
}

const bin = [
  box(-0.84, -0.61, 0, 1.68, 1.22, 0.1, wood, 'timber'),
  ...sides.flatMap((s) => [
    box(s * 0.8 - 0.04, -0.61, 0.1, 0.08, 1.22, 0.68, wood, 'timber'),
    box(-0.76, s * 0.57 - 0.04, 0.1, 1.52, 0.08, 0.68, wood, 'timber'),
    ...sides.map((d) =>
      box(s * 0.83 - 0.055, d * 0.59 - 0.055, 0, 0.11, 0.11, 1.83, metal),
    ),
  ]),
  box(-1.05, -0.77, 1.83, 2.1, 1.54, 0.09, metal, 'iron'),
];
const lime = mound('quicklime', 0.71, 0.5, 0.2);
function gate(tip: number) {
  const end = p(0.88, 0.11, 1.03 + tip);
  return [
    box(0.79, -0.09, 0.59, 0.1, 0.18, 0.16, metal),
    tube(p(0.86, 0, 0.67), end, 0.026, metal),
    tube(end, p(0.96, 0.11, end.z), 0.041, wood),
  ];
}
function chute(rail: number, t: number, flow: boolean) {
  const height = rail + 1.3;
  const floor = (x: number, y: number) =>
    p(x, 1.46 + 1.48 * y, height + (0.94 - height) * y);
  const pieces: PlacedPart['shapes'] = [
    surface(
      [floor(-0.34, 0), floor(0.34, 0), floor(0.34, 1), floor(-0.34, 1)],
      metal,
      'iron',
    ),
  ];
  for (const s of sides)
    pieces.push(tube(floor(s * 0.34, 0), floor(s * 0.34, 1), 0.055, metal));
  if (flow)
    for (let i = 0; i < 16; i++) {
      const u = (t * 1.3 + i / 16) % 1;
      const q = floor(0.2 * Math.sin(i * 11), u);
      pieces.push(
        tube(
          p(q.x, q.y, q.z + 0.04),
          p(q.x, q.y + 0.12, q.z + 0.01),
          0.048,
          rockOf('quicklime').color,
        ),
      );
    }
  return pieces;
}
export function limeUnloading(
  x: number,
  rail: number,
  t: number,
  share: number,
  open: boolean,
  moving: boolean,
) {
  const at = p(x, 3.2);
  const pose = reachingPose();
  const tip = moving && open ? Math.sin(t * 3) * 0.16 : 0;
  pose.hands[0] = p(0.5, -0.16, 1.03 + tip);
  pose.elbows[0] = elbow(pose, -1, pose.hands[0]);
  const parts = [
    freightPart('lime-bin', at, bin),
    freightPart('gate', at, gate(tip)),
    ...placedPersonnel('brakeman', p(x + 1.38, 3.15), Math.PI, pose),
  ];
  if (open) parts.push(freightPart('lime-chute', p(x), chute(rail, t, moving)));
  if (share > 0)
    parts.push(freightPart('lime', p(x, 3.2, 0.1 + share * 0.49), lime));
  return parts;
}
