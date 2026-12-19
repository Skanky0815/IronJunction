import { point, type Vec3 } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';

export const doorHalf = 0.79;
export const decks = [1.29, 2.33];
export const sides = [-1, 1];
export const restingA8 = { door: 0, hatch: 0 };
export type A8Motion = typeof restingA8;

export function hatchRow(s: number, half: number, e: number, deck: number) {
  const width = (half - doorHalf) / 3;
  const start = e < 0 ? -half : doorHalf;
  return [0, 1, 2]
    .filter((i) => deck || e !== -s || i !== (e < 0 ? 0 : 2))
    .map((i) => ({
      id: ['hatch', s, e, deck, i].join(':'),
      origin: point(start + (i + 0.5) * width, s * 1.445, decks[deck] + 0.32),
    }));
}

export function sideHatches(s: number, half: number) {
  return sides.flatMap((e) => decks.flatMap((_, i) => hatchRow(s, half, e, i)));
}

export function hatchBoard(s: number, half: number, e: number, deck: number) {
  const start = e < 0 ? -half : doorHalf;
  const end = e < 0 ? -doorHalf : half;
  const row = hatchRow(s, half, e, deck);
  const plank = (x: number, w: number, z: number, h: number) =>
    box(
      x,
      s * 1.34 - 0.032,
      decks[deck] + z,
      w,
      0.064,
      h,
      0x99533c,
      'wagonWood',
    );
  const gaps = row.map(({ origin }) => origin.x);
  return [
    plank(start, end - start, 0, 0.105),
    plank(start, end - start, 0.305, 0.105),
    ...[start, ...gaps.map((x) => x + 0.2)].map((x, i) =>
      plank(x, (i < gaps.length ? gaps[i] - 0.2 : end) - x, 0.105, 0.2),
    ),
    ...gaps.flatMap((x) => hatchFrame(x, s, decks[deck])),
  ];
}

function hatchFrame(x: number, s: number, z: number) {
  const y = s * 1.39 - 0.02;
  return [
    ...[0.07, 0.305].map((h) =>
      box(x - 0.24, y, z + h, 0.48, 0.04, 0.035, 0x542f23),
    ),
    ...[-0.24, 0.2].map((dx) =>
      box(x + dx, y, z + 0.105, 0.04, 0.04, 0.2, 0x542f23),
    ),
    tube(
      point(x - 0.18, s * 1.445, z + 0.32),
      point(x + 0.18, s * 1.445, z + 0.32),
      0.018,
      0x493a32,
    ),
  ];
}

function rotate(p: Vec3, angle: number) {
  const c = Math.cos(angle),
    s = Math.sin(angle);
  return point(p.x, p.y * c - p.z * s, p.y * s + p.z * c);
}

export function hatchLeaf(s: number, fraction: number) {
  const angle = (s * fraction * Math.PI * 110) / 180;
  return [
    ...panel(angle, 0.44, -s * 0.03, 0, 0.23, 0x82412c),
    ...panel(angle, 0.064, -s * 0.005, -0.155, 0.12, 0x393a34),
  ];
}

function panel(
  angle: number,
  width: number,
  y: number,
  top: number,
  height: number,
  color: number,
) {
  const ring = (d: number) =>
    [
      [-width, top],
      [width, top],
      [width, top - height],
      [-width, top - height],
    ].map(([x, z]) => rotate(point(x / 2, y + d, z), angle));
  const a = ring(0.016),
    b = ring(-0.016);
  return [
    surface(a, color),
    surface([...b].reverse(), color),
    ...a.map((p, i) => {
      const j = (i + 1) % 4;
      return surface([p, b[i], b[j], a[j]], color);
    }),
  ];
}
