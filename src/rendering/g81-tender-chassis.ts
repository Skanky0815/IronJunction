import { g81TenderFramePlates } from './g81-tender-frame-plates';
import { point } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { G81 } from './g81-spec';
export function g81TenderChassis(axles = G81.tenderAxles) {
  return [
    box(G81.rear, -1.35, 1.04, 5.86, 2.7, 0.175, G81.red),
    box(G81.rear, -1.35, 1.215, 5.86, 2.7, 0.015, G81.black),
    ...[-1, 1].flatMap((s) => sideFrame(s, axles)),
  ];
}
function sideFrame(side: number, axles: number[]) {
  const y = side * 1.02;
  return [
    ...g81TenderFramePlates(y, axles),
    ...[0.95].map((z) =>
      box(G81.rear, y - 0.065, z, 5.86, 0.13, 0.09, G81.red),
    ),
    ...axles.flatMap((x) => [
      box(x - 0.28, y - 0.065, 0.51, 0.56, 0.13, 0.53, G81.red),
      box(x - 0.18, y + side * 0.08 - 0.1, 0.39, 0.36, 0.2, 0.28, G81.red),
      tube(
        point(x, y, 0.52),
        point(x, y + side * 0.23, 0.52),
        0.09,
        G81.darkRed,
      ),
      ...leafSpring(x, y),
    ]),
  ];
}
function leafSpring(x: number, y: number) {
  return [
    ...Array.from({ length: 5 }, (_, i) => {
      const half = 0.37 + i * 0.055;
      return box(
        x - half,
        y - 0.09,
        0.86 + i * 0.025,
        half * 2,
        0.18,
        0.019,
        G81.darkRed,
      );
    }),
    box(x - 0.055, y - 0.12, 0.84, 0.11, 0.24, 0.18, G81.red),
    ...[-0.59, 0.59].map((offset) =>
      box(x + offset - 0.035, y - 0.085, 0.9, 0.07, 0.17, 0.19, G81.red),
    ),
  ];
}
