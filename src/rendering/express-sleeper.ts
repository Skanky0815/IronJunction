import { box } from './platform-primitives';
import { expressPart, expressWindows } from './express-coach-spec';
export function sleeperInterior() {
  const windows = expressWindows('wl6u');
  return expressPart(
    'sleeping-compartments',
    windows.flatMap(({ x }, i) => [
      ...[-1, 1].flatMap((side) => curtains(x, side, i)),
      box(x - (i % 2 ? 0.43 : 0.965), -0.78, 1.38, 0.04, 2.1, 1.95, 0x644833),
      ...(i === windows.length - 1
        ? [box(x + 0.945, -0.78, 1.38, 0.04, 2.1, 1.95, 0x644833)]
        : []),
      ...[1.56, 2.36].flatMap((z) => berth(x + (i % 2 ? 0.16 : -0.16), z)),
    ]),
  );
}
function berth(x: number, z: number) {
  return [
    box(x - 0.29, -0.74, z, 0.58, 1.98, 0.08, 0x73503b),
    box(x - 0.28, -0.73, z + 0.08, 0.56, 1.94, 0.09, 0xbca781),
    box(x - 0.26, 0.89, z + 0.17, 0.52, 0.28, 0.08, 0xefe2c4),
  ];
}
function curtains(x: number, s: number, i: number) {
  const w = i % 3 === 0 ? 0.32 : 0.12;
  return [-1, 1].flatMap((d) =>
    Array.from({ length: 3 }, (_, j) =>
      box(
        x + d * (0.317 - w / 2) - w / 2 + (j * w) / 3,
        s * 1.35 - 0.02,
        2.18,
        w / 3,
        0.04,
        0.89,
        j % 2 ? 0x663431 : 0x813e34,
      ),
    ),
  );
}
