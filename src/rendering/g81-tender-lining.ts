import { point } from './modular/assembly';
import { tube } from './platform-primitives';
import { G81 } from './g81-spec';
export function g81TenderLining() {
  return [-1, 1].flatMap((side) => [
    ...[
      [G81.tenderTankRear + 0.11, -6.41],
      [-6.29, -4.89],
      [-4.77, -3.28],
    ].flatMap(([a, b]) => panel(a, b, side * 1.319, 1.35, 2.34)),
    ...closedLine(
      [
        [-7.24, 2.57],
        [-3.23, 2.57],
        [-3.23, 2.77],
        [-3.98, 3.08],
        [-7.24, 3.08],
      ],
      side * 1.228,
    ),
  ]);
}
export function g81CabLining() {
  return [-1, 1].flatMap((side) =>
    panel(-2.2, -0.29, side * 1.319, 1.67, 2.37),
  );
}
function panel(a: number, b: number, y: number, lo: number, hi: number) {
  return [0, 0.035].flatMap((d) =>
    closedLine(
      [
        [a + d, lo + d],
        [b - d, lo + d],
        [b - d, hi - d],
        [a + d, hi - d],
      ],
      y,
    ),
  );
}
function closedLine(profile: number[][], y: number) {
  return profile.map(([x, z], i) => {
    const [nx, nz] = profile[(i + 1) % profile.length];
    return tube(point(x, y, z), point(nx, y, nz), 0.007, G81.lining);
  });
}
