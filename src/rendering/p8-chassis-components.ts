import { piercedPlate } from './g81-tender-frame-plates';
import { p8Counterweight } from './p8-counterweights';
import { point } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { g81Wheel } from './g81-wheel';
import { P8 } from './p8-spec';
export function p8Wheels(
  xs: number[],
  radius: number,
  driven: boolean,
  tender = false,
  rotation = 0,
  includeRim = true,
) {
  return xs.flatMap((x) =>
    [-1, 1].flatMap((side) =>
      [
        ...spokedWheel(x, radius, side, driven, rotation, includeRim),
        ...(driven && x === P8.axles[1]
          ? [p8Counterweight(x, side, rotation)]
          : []),
      ].map((p) => ({
        ...p,
        id: p.id.replace('g81:', 'p8:'),
        parent: tender ? 'p8:tender' : 'p8:engine',
      })),
    ),
  );
}
function spokedWheel(
  x: number,
  radius: number,
  side: number,
  driven: boolean,
  rotation: number,
  includeRim: boolean,
) {
  return g81Wheel(
    x,
    radius,
    side,
    driven,
    rotation - 0.3,
    includeRim,
    driven ? P8.drivingSpokePairs * 2 : 10,
  ).filter((p) => !p.id.endsWith(':counterweight'));
}
export function p8Bogie(center: number, spacing: number) {
  return [-1, 1].flatMap((s) => [
    box(
      center - spacing / 2 - 0.2,
      s * 0.92 - 0.05,
      0.35,
      spacing + 0.4,
      0.1,
      0.12,
      P8.red,
    ),
    box(
      center - spacing / 2 - 0.2,
      s * 0.92 - 0.05,
      0.87,
      spacing + 0.4,
      0.1,
      0.13,
      P8.red,
    ),
    ...piercedPlate(
      center - spacing / 2 + 0.2,
      center + spacing / 2 - 0.2,
      s * 0.96,
    ),
    ...[-1, 1].flatMap((a) => bogieBearing(center + (a * spacing) / 2, s)),
    tube(point(center, -0.82, 0.72), point(center, 0.82, 0.72), 0.08, P8.red),
  ]);
}
function bogieBearing(x: number, s: number) {
  return [
    box(x - 0.16, s * 0.98 - 0.07, 0.48, 0.32, 0.14, 0.4, P8.red),
    tube(point(x, s * 0.98, 0.52), point(x, s * 1.17, 0.52), 0.09, P8.darkRed),
    ...Array.from({ length: 5 }, (_, i) =>
      box(
        x - 0.37 - i * 0.055,
        s * 0.98 - 0.09,
        0.86 + i * 0.025,
        0.74 + i * 0.11,
        0.18,
        0.019,
        P8.darkRed,
      ),
    ),
    box(x - 0.055, s * 0.98 - 0.12, 0.84, 0.11, 0.24, 0.18, P8.red),
    ...[-0.59, 0.59].map((d) =>
      box(x + d - 0.035, s * 0.98 - 0.085, 0.9, 0.07, 0.17, 0.19, P8.red),
    ),
  ];
}
