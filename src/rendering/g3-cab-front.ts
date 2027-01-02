import { CAB_INSIDE } from './cab-interior';
import { point, type Vec3 } from './modular/assembly';
import { ovalSunshade, SUNSHADE_REACH } from './cab-sunshade';
import { surface } from './platform-primitives';
import { G3, G3_CAB_HALF, G3_TOP, g3RoofHeight } from './g3-spec';
import { t3OvalWindow } from './t3-oval-window';

const WINDOW = { y: 0.975, z: 2.84, halfZ: 0.45 };
const HALF = G3.fireboxHalf;
const OVERLAP = 0.015;
const CROWN = G3_TOP - HALF;
type YZ = [number, number];

export function g3CabFront(floor = G3.deckZ, drop = 0) {
  return [-1, 1].flatMap((s) => [
    ...pieces(floor, drop).flatMap((piece) => panel(piece, s)),
    ...frontWindow(s, drop),
  ]);
}

function frontWindow(s: number, drop: number) {
  const x = G3.cabFront - 0.01,
    inside = (p: Vec3) => p.x < x - 0.02;
  return [
    ...t3OvalWindow(x, s * WINDOW.y, WINDOW.z - drop).map((shape) =>
      shape.kind === 'surface' &&
      shape.color === G3.green &&
      shape.points.every(inside)
        ? { ...shape, color: CAB_INSIDE }
        : shape,
    ),
    ...sunshade(x + 0.04, point(x, s * WINDOW.y, WINDOW.z - drop)),
  ];
}

function sunshade(base: number, center: Vec3) {
  const scale = 0.15 / (0.035 + SUNSHADE_REACH),
    pull = (p: Vec3) => point(base + (p.x - base) * scale, p.y, p.z);
  return ovalSunshade(base, center.y, center.z, G3.green).map((shape) =>
    shape.kind === 'surface'
      ? { ...shape, points: shape.points.map(pull) }
      : shape.kind === 'tube'
        ? { ...shape, from: pull(shape.from), to: pull(shape.to) }
        : shape,
  );
}

const roofArc = (from: number, to: number, drop: number): YZ[] =>
  Array.from({ length: 5 }, (_, i) => {
    const y = from + ((to - from) * i) / 4;
    return [y, g3RoofHeight(y) - drop];
  });

const fireboxArc = (): YZ[] =>
  Array.from({ length: 7 }, (_, i) => {
    const a = (i * Math.PI) / 12;
    return [HALF * Math.sin(a), CROWN + HALF * Math.cos(a)];
  });

function pieces(floor: number, drop: number): YZ[][] {
  const low = WINDOW.z - drop - WINDOW.halfZ + OVERLAP,
    high = WINDOW.z - drop + WINDOW.halfZ - OVERLAP;
  return [
    [
      [HALF, floor],
      [G3_CAB_HALF, floor],
      [G3_CAB_HALF, low],
      [HALF, low],
    ],
    [[HALF, high], [G3_CAB_HALF, high], ...roofArc(G3_CAB_HALF, HALF, drop)],
    [
      [HALF + OVERLAP, high],
      ...roofArc(HALF + OVERLAP, 0, drop),
      ...fireboxArc(),
      [HALF + OVERLAP, CROWN],
    ],
  ];
}

function panel(piece: YZ[], s: number) {
  const x = G3.cabFront,
    outline = piece.map(([y, z]) => point(x, s * y, z)),
    out = s > 0 ? outline : [outline[0], ...outline.slice(1).reverse()];
  return [
    surface(out, G3.green),
    surface(
      [...out].reverse().map((p) => ({ ...p, x: x - 0.02 })),
      CAB_INSIDE,
    ),
  ];
}
