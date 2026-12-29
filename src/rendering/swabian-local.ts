import { swabianModels } from '../shared/bay-local-spec';
import { bayGreen } from './bay-express';
import type { Part } from './modular/assembly';
import { box } from './platform-primitives';
import { glazed, sideWallWithOpening, WAGON_GLASS } from './wagon-glass';
type Car = keyof typeof swabianModels;
const paint = (v: Car) =>
  v === 'wueBC39' || v === 'wueGep'
    ? 0x485039
    : v === 'wueC72'
      ? 0x99978c
      : v === 'di08'
        ? 0x89887e
        : 0x743c2e;
const black = 0x262724;
export function swabianPaint(parts: Part[], v: Car) {
  return parts.map((part) => ({
    ...part,
    shapes: part.shapes.map((shape) =>
      shape.color === bayGreen
        ? { ...shape, color: paint(v) }
        : shape.color === 0xc0cbbd
          ? { ...shape, color: 0xaaa79a }
          : shape,
    ),
  }));
}
function bays(v: Car, s: number) {
  const { centers, toilet } = swabianModels[v];
  const opening = (x: number, r: number, wc = false) => ({
    from: x - r,
    to: x + r,
    bottom: 2.075,
    top: 2.99,
    wc,
  });
  return centers.flatMap((x, i) => {
    if (i === toilet) return [opening(x, 0.23, s < 0)];
    if (v === 'wueC72' || v === 'wueE' || v === 'wueE4')
      return [opening(x - 0.268, 0.221), opening(x + 0.268, 0.221)];
    return [opening(x, v === 'ci05' ? 0.395 : 0.285)];
  });
}
export function swabianWall(v: Car, s: number) {
  const { half } = swabianModels[v];
  const openings = bays(v, s);
  return [
    ...sideWallWithOpening(
      {
        at: s * 1.51 - 0.04,
        depth: 0.08,
        from: -half,
        to: half,
        bottom: 1.13,
        top: 3.18,
        color: paint(v),
        material: 'coachPaint',
      },
      openings,
    ),
    ...openings.flatMap(({ from, to, wc }) => windowBay(s, from, to, wc)),
    ...trim(v, s),
  ];
}
function trim(v: Car, s: number) {
  const { half, centers } = swabianModels[v];
  return [
    ...[1.15, 2.035, 3.101].map((z) =>
      box(-half, s * 1.558 - 0.017, z, 2 * half, 0.034, 0.043, black),
    ),
    ...[-1, 1].map((e) =>
      box(
        e * (half - 0.045) - 0.028,
        s * 1.546 - 0.024,
        1.15,
        0.056,
        0.048,
        1.96,
        black,
      ),
    ),
    ...panels(v, s, centers),
  ];
}
function panels(v: Car, s: number, centers: number[]) {
  return [
    ...centers
      .slice(1)
      .map((x, i) =>
        box(
          (x + centers[i]) / 2 - 0.014,
          s * 1.553 - 0.009,
          1.2,
          0.028,
          0.018,
          0.83,
          paint(v),
        ),
      ),
  ];
}
function windowBay(s: number, a: number, b: number, wc: boolean) {
  const width = b - a;
  const y = s * 1.534;
  const wood = 0x9e693c;
  const pane = box(
    a + 0.048,
    y - 0.006,
    2.123,
    width - 0.096,
    0.012,
    0.818,
    wc ? 0xc2c8bc : WAGON_GLASS,
  );
  return [
    wc ? pane : glazed(pane),
    ...[a, b - 0.048].map((x) =>
      box(x, y - 0.03, 2.075, 0.048, 0.06, 0.915, wood),
    ),
    ...[2.075, 2.942].map((z) => box(a, y - 0.03, z, width, 0.06, 0.048, wood)),
    box(a - 0.04, y - 0.045, 2.99, width + 0.08, 0.09, 0.032, black),
  ];
}
