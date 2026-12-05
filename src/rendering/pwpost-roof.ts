import { point } from './modular/assembly';
import { box, surface } from './platform-primitives';
import { barrelRoofHeight, roofEndCap } from './compartment-coach-roof-profile';
import { PWPOST as P, pwpostPart } from './pwpost-spec';
export function pwpostRoof() {
  return [
    pwpostPart('roof', [...barrel(P.cabEnd, 5.36, 1.51, 3.35, 0.27)]),
    pwpostPart(
      'clerestory',
      [-1, 1].flatMap((side) => clerestorySide(side)),
    ),
    pwpostPart(
      'clerestory-roof',
      barrel(P.cabEnd - 0.05, 5.36, 0.59, 3.93, 0.065),
    ),
    ...[P.cabEnd, P.end - 0.08].map((x, i) =>
      pwpostPart(`roof-end:${i}`, [
        ...roofEndCap(x, 0.08, 1.4, 3.332, 1.51, 0.27, P.paint),
        box(x, -0.52, 3.59, 0.08, 1.04, 0.34, P.paint, 'coachPaint'),
        ...roofEndCap(x, 0.08, 0.52, 3.912, 0.59, 0.065, P.paint),
      ]),
    ),
  ];
}
function barrel(
  start: number,
  end: number,
  half: number,
  z: number,
  rise: number,
  min = -half,
  max = half,
) {
  return Array.from({ length: 16 }, (_, i) => {
    const a = min + (i * (max - min)) / 16,
      b = a + (max - min) / 16;
    return surface(
      [
        point(start, a, barrelRoofHeight(a, half, z, rise)),
        point(end, a, barrelRoofHeight(a, half, z, rise)),
        point(end, b, barrelRoofHeight(b, half, z, rise)),
        point(start, b, barrelRoofHeight(b, half, z, rise)),
      ],
      P.roof,
      'coachRoof',
    );
  });
}
function clerestorySide(side: number) {
  const start = P.cabEnd,
    length = P.end - start,
    y = side * 0.54;
  return [
    ...[3.59, 3.87].map((z) =>
      box(start, y - 0.035, z, length, 0.07, 0.06, P.paint, 'coachPaint'),
    ),
    ...Array.from({ length: 15 }, (_, i) => {
      const x = start + (i * length) / 15;
      return box(
        x + 0.07,
        y - 0.016,
        3.65,
        length / 15 - 0.13,
        0.032,
        0.22,
        0x8c9b96,
      );
    }),
    ...clerestoryPosts(side, start, length),
  ];
}

function clerestoryPosts(side: number, start: number, length: number) {
  const y = side * 0.54;
  return [
    ...Array.from({ length: 16 }, (_, i) =>
      box(
        start + (i * length) / 15 - 0.024,
        y - 0.035,
        3.62,
        0.048,
        0.07,
        0.27,
        P.paint,
      ),
    ),
  ];
}
