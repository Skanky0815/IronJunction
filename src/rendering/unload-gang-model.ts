import { isRampFreight, rampStock, type RampFreight } from './ramp-freight';
import { boardStack, isTimber, type Timber } from './timber-handling';
import { isDairy, dairyUnit, type Dairy } from './cold-freight';
import { carryingSack, type SackKind } from './freight-sacks';
import { beerBarrel } from './beer-barrel';
import { fishBasket } from './fish-basket';
import { parcel } from './cargo-parcel';
import { placeAssembly, point } from './modular/assembly';
import type { Part, PlacedPart, Vec3 } from './modular/assembly';
import { placedPersonnel } from './personnel-model';
import { surface } from './platform-primitives';
import type { PersonnelPose, PersonnelRole } from './personnel-poses';
import {
  CLIPBOARD_HANDS,
  reachingPose,
  readingPose,
  restingPose,
} from './gang-poses';
import { PERSONNEL_COLORS } from './personnel-clothing';
import { stackedLogs } from './cargo-loads';
import type { LoadBed } from './cargo-bed';
import { CRATE_SIZES, luggageCrate } from './luggage-crate';

export type GangGoods =
  | RampFreight
  | Dairy
  | SackKind
  | 'beer'
  | 'fish'
  | 'crates'
  | Timber
  | 'coal'
  | 'parcels';
export type GangMember = {
  at: Vec3;
  angle: number;
  role: PersonnelRole;
  pose?: PersonnelPose;
};

export const GANG_HALF_LENGTH = 3.2;
export const FILL_STEPS = 6;
const FACE = -Math.PI / 2;
const PAPER = 0xf1ead2;
const JACKETS = [0x455362, 0x5a5248, 0x4d5a4a, 0x3f4650];
const SHIRTS = [0x7d8177, 0x8a7f6a, 0x6f7768, 0x7d8177];
const CAPS = [0x303d48, 0x3a352e, 0x5d5a50, 0x2e3a33];

const COAL_LINE: [number, number][] = [
  [-2.6, FACE + 0.3],
  [-1.3, FACE + 0.15],
  [1.3, FACE - 1.1],
  [2.7, FACE - 0.6],
];

function coalGang(worker: PersonnelRole) {
  return COAL_LINE.map(([x, angle], i): GangMember => ({
    at: point(x, 2.2),
    angle,
    role: i < 2 ? worker : 'brakeman',
    pose: i === 2 ? restingPose() : i === 3 ? readingPose() : undefined,
  }));
}

export function gangMembers(
  worker: PersonnelRole,
  ramp: boolean,
  coal = false,
) {
  if (coal) return coalGang(worker);
  const front = ramp ? 2.15 : 2.4,
    back = ramp ? 3.05 : 3.3,
    hands = worker === 'fireman' ? undefined : reachingPose();
  const members: GangMember[] = [
    { at: point(-1.6, front), angle: FACE + 0.15, role: worker, pose: hands },
    { at: point(1.6, front), angle: FACE - 0.45, role: worker },
    {
      at: point(-2.9, back),
      angle: FACE + 1.2,
      role: worker,
      pose: restingPose(),
    },
    {
      at: point(2.6, back + 0.1),
      angle: FACE - 0.85,
      role: 'brakeman',
      pose: readingPose(),
    },
  ];
  return members;
}

function recolor(parts: PlacedPart[], i: number): PlacedPart[] {
  const swap = new Map([
    [PERSONNEL_COLORS.blue, JACKETS[i]],
    [PERSONNEL_COLORS.shirt, SHIRTS[i]],
    [PERSONNEL_COLORS.cap, CAPS[i]],
    [0x5d5a50, CAPS[(i + 2) % 4]],
  ]);
  return parts.map((p) => ({
    ...p,
    shapes: p.shapes.map((s) => ({
      ...s,
      color: swap.get(s.color) ?? s.color,
    })),
  }));
}

const TILT = 0.45;

function slab(
  near: number,
  far: number,
  half: number,
  lift: number,
  color: number,
) {
  const at = (x: number, y: number) =>
    point(
      CLIPBOARD_HANDS.x - 0.06 + x * Math.cos(TILT),
      y,
      CLIPBOARD_HANDS.z + lift + x * Math.sin(TILT),
    );
  return surface(
    [at(near, -half), at(far, -half), at(far, half), at(near, half)],
    color,
  );
}

function clipboard(m: GangMember) {
  return placeAssembly(
    {
      id: 'gang:clipboard',
      parts: [
        {
          id: 'clipboard',
          origin: m.at,
          yaw: m.angle,
          shapes: [
            slab(0, 0.34, 0.13, 0, 0x6b4a2f),
            slab(0, 0.34, 0.13, 0.016, 0x6b4a2f),
            slab(0.03, 0.31, 0.11, 0.022, PAPER),
          ],
        },
      ],
    },
    {},
  );
}

const groundBed = (halfLength: number, halfWidth: number): LoadBed => ({
  halfLength,
  halfWidth,
  floor: 0,
  heapBase: 0.2,
  clamp: { x: halfLength - 0.1, y: halfWidth - 0.1 },
});

function shift<T extends Part['shapes'][number]>(s: T, by: Vec3): T {
  const move = (p: Vec3) => point(p.x + by.x, p.y + by.y, p.z + by.z);
  if (s.kind === 'tube') return { ...s, from: move(s.from), to: move(s.to) };
  if (s.kind === 'box') return { ...s, from: move(s.from) };
  return { ...s, points: s.points.map(move) };
}

function crates(fill: number): Part['shapes'] {
  const { width: w, depth: d, height: h } = CRATE_SIZES.medium,
    count = Math.ceil(fill * FILL_STEPS);
  return Array.from({ length: count }, (_, i) => {
    const x = ((i % 3) - 1) * (w + 0.08),
      z = Math.floor(i / 3) * h;
    return luggageCrate('medium').map((s) =>
      shift(s, point(x - w / 2, -d / 2, z)),
    );
  }).flat();
}

function barrels(fill: number) {
  return Array.from({ length: Math.ceil(fill * FILL_STEPS) }, (_, i) =>
    beerBarrel(((i % 3) - 1) * 0.71, i < 3 ? 0.09 : 0.8, 0),
  ).flat();
}

function milkStock(fill: number, y: number) {
  return Array.from({ length: Math.ceil(fill * FILL_STEPS) }, (_, i) =>
    dairyUnit(
      'Rohmilch',
      -1.02 - (i % 3) * 0.54,
      3.42 - y + Math.floor(i / 3) * 0.56,
    ),
  ).flat();
}

function dairyStock(goods: Dairy, fill: number, y: number) {
  if (goods === 'Rohmilch') return milkStock(fill, y);
  return Array.from({ length: Math.ceil(fill * FILL_STEPS) }, (_, i) =>
    dairyUnit(goods, ((i % 3) - 1) * 0.65, i < 3 ? 0 : 0.54),
  ).flat();
}

function goodsParts(goods: GangGoods, ramp: boolean, fill: number): Part[] {
  const at = point(0, ramp ? 3.05 : isTimber(goods) ? 4.78 : 3.4);
  const part = (id: string, shapes: Part['shapes']): Part => ({
    id: `gang:${id}`,
    origin: at,
    shapes,
  });
  if (isRampFreight(goods)) return [part(goods, rampStock(goods, fill))];
  if (isDairy(goods)) return [part('dairy', dairyStock(goods, fill, at.y))];
  if (goods === 'beer') return [part('barrels', barrels(fill))];
  const length = Math.ceil(fill * FILL_STEPS);
  if (goods === 'fish')
    return Array.from({ length }, (_, i) =>
      fishBasket(
        'gang:basket:' + i,
        point(((i % 3) - 1) * 0.84, at.y + (i < 3 ? -0.27 : 0.27)),
      ),
    );
  if (goods === 'parcels') return [part('parcels', parcels(fill))];
  if (goods === 'boards') return [part('boards', boardStack(fill))];
  if (goods === 'logs') return stackedLogs(groundBed(2.4, 0.9), fill, part);
  if (goods === 'crates' || goods === 'coal')
    return [part('crates', crates(fill))];
  const sacks = Array.from({ length: Math.ceil(fill * FILL_STEPS) }, (_, i) =>
    carryingSack(((i % 3) - 1) * 0.79, 0, Math.floor(i / 3) * 0.34, goods),
  ).flat();
  return [part('sacks', sacks)];
}

export function loadingCrew(ramp: boolean) {
  return [-1, 1].flatMap((side, i) => {
    const at = point(side * 1.6, ramp ? 2.3 : 2.55);
    const pose = i ? restingPose() : reachingPose();
    return recolor(
      placedPersonnel('brakeman', at, FACE - side * 0.25, pose),
      i,
    );
  });
}

function beerCrew(
  worker: PersonnelRole,
  ramp: boolean,
  fill: number,
  hinge: number,
) {
  const members = gangMembers(worker, ramp);
  const row = fill > 0.5 ? 0.8 : 0.09;
  members[0].at.x = -hinge * 1.05;
  members[0].angle = FACE + hinge * 0.15;
  members[1].at = point(0, (ramp ? 3.05 : 3.4) + row + 0.73);
  members[1].angle = FACE;
  return members;
}

export function gangParts(
  worker: PersonnelRole,
  goods: GangGoods,
  ramp: boolean,
  fill = 1,
  hinge = 1,
  inside = false,
  relay = false,
): PlacedPart[] {
  const coal = inside || goods === 'coal',
    members =
      goods === 'beer'
        ? beerCrew(worker, ramp, fill, hinge)
        : gangMembers(worker, ramp, coal);
  if (isTimber(goods)) members[3].at.x = 2.9;
  if (relay && goods === 'beer') {
    members[1].at = point(0, 3.98);
    members[3].at.x = 2.9;
  }
  return [
    ...members.flatMap((m, i) =>
      (inside && i === 1) ||
      (relay && (i === 0 || (i === 1 && goods !== 'beer')))
        ? []
        : recolor(placedPersonnel(m.role, m.at, m.angle, m.pose), i),
    ),
    ...clipboard(members[3]),
    ...(coal ? [] : stagedGoods(goods, ramp, fill, relay, hinge)),
  ];
}

function stagedGoods(
  goods: GangGoods,
  ramp: boolean,
  fill: number,
  relay: boolean,
  hinge: number,
) {
  const parts = placeAssembly(
    { id: 'gang:goods', parts: goodsParts(goods, ramp, fill) },
    {},
  );
  if (relay && goods !== 'Rohmilch' && !isTimber(goods))
    for (const p of parts)
      p.position.x +=
        goods === 'beer' ? (hinge || 1) * 1.45 : isDairy(goods) ? -1.32 : -0.62;
  return parts;
}

function parcels(fill: number) {
  return Array.from({ length: Math.ceil(fill * FILL_STEPS) }, (_, i) =>
    parcel(((i % 3) - 1) * 0.74 - 0.325, -0.26, Math.floor(i / 3) * 0.42),
  ).flat();
}
