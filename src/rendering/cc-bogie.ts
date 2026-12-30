import { ccBogiePlates } from './cc-bogie-plates';
import { point } from './modular/assembly';
import type { Part } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { wagonRunningGear } from './goods-wagon-running-gear';
import { CC } from './cc-spec';

export function ccBogie(
  id: string,
  x: number,
  parent = 'cc',
  base = CC.axleBase,
  american = false,
): Part[] {
  const root = 'cc:bogie:' + id;
  return [
    {
      id: root,
      parent,
      origin: point(x),
      drive: 'ccBogie:' + id,
      shapes: american ? americanFrame(base) : bogieFrame(base),
      anchors: { pivot: point(0, 0, 1.18) },
    },
    ...bogieRunningGear(root, base),
  ];
}
function bogieRunningGear(root: string, base: number): Part[] {
  return wagonRunningGear(base)
    .filter((p) => !p.id.includes('suspension'))
    .map((p) => ({
      ...p,
      id: root + ':' + p.id.slice(4),
      parent: root,
      anchors: p.id.includes('axle:')
        ? { center: point(0, 0, 0.5) }
        : p.id.includes('wheel:')
          ? { rail: point(0, Number(p.id.split(':').at(-1)) * 0.75, 0) }
          : p.anchors,
    }));
}
function americanFrame(base: number) {
  const half = base / 2;
  return [
    ...[-1, 1].flatMap((side) => americanSide(half, side)),
    ...[-half - 0.25, half + 0.25].map((x) =>
      box(x - 0.055, -1.08, 0.78, 0.11, 2.16, 0.12, 0x343b34),
    ),
    box(-0.2, -1.1, 0.91, 0.4, 2.2, 0.25, 0x3e463b),
  ];
}
function americanSide(half: number, side: number) {
  const y = side * 1.07,
    color = 0x424a40;
  return [
    box(-half - 0.31, y - 0.07, 0.76, 2 * half + 0.62, 0.14, 0.14, color),
    box(-0.44, y - 0.08, 0.38, 0.88, 0.16, 0.1, color),
    box(-0.45, y - 0.08, 0.93, 0.9, 0.16, 0.1, color),
    ...[-1, 1].flatMap((d) => [
      ...bearing(d * half, side),
      box(d * half - 0.2, y - 0.09, 0.71, 0.4, 0.18, 0.07, color),
      tube(point(d * half, y, 0.67), point(d * 0.39, y, 0.43), 0.055, color),
      tube(point(d * half, y, 0.84), point(d * 0.39, y, 0.98), 0.055, color),
      box(d * 0.4 - 0.04, y - 0.08, 0.45, 0.08, 0.16, 0.51, color),
      ...Array.from({ length: 5 }, (_, i) =>
        box(
          d * 0.18 - 0.13,
          y - 0.1,
          0.48 + i * 0.057,
          0.26,
          0.2,
          0.042,
          0x575e54,
        ),
      ),
    ]),
  ];
}
function bogieFrame(base: number) {
  return [
    ...[-1, 1].flatMap((side) => [
      ...ccBogiePlates(side),
      ...[-base / 2, base / 2].flatMap((x) => axleBox(x, side)),
      ...[-0.3, 0.3].flatMap((x) => spring(x, side)),
    ]),
    ...[-1.5, 0, 1.5].map((x) =>
      box(x - 0.07, -1.08, 0.82, 0.14, 2.16, 0.13, 0x363e34),
    ),
    box(-0.2, -0.6, 1.02, 0.4, 1.2, 0.16, 0x3e463b),
  ];
}
function bearing(x: number, side: number) {
  return [
    box(x - 0.15, side * 1.07 - 0.12, 0.46, 0.3, 0.24, 0.27, 0x30372e),
    box(x - 0.11, side * 1.21 - 0.02, 0.5, 0.22, 0.04, 0.18, 0x53594e),
  ];
}
function axleBox(x: number, side: number) {
  return [
    ...bearing(x, side),
    ...Array.from({ length: 4 }, (_, i) =>
      tube(
        point(x - 0.48 + i * 0.04, side * 1.05, 0.91 - i * 0.025),
        point(x + 0.48 - i * 0.04, side * 1.05, 0.91 - i * 0.025),
        0.021,
        0x4b5145,
      ),
    ),
  ];
}
function spring(x: number, side: number) {
  return Array.from({ length: 5 }, (_, i) =>
    tube(
      point(x - 0.1, side * 1.06, 0.87 + i * 0.028),
      point(x + 0.1, side * 1.06, 0.87 + i * 0.028),
      0.021,
      0x65705f,
    ),
  );
}
