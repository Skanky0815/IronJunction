import { point } from './modular/assembly';
import type { Part } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
import { DORMER_X } from './worker-estate-layout';
import { estateRoofZ } from './worker-estate-roof';
import { workerOpening } from './worker-house-openings';

const D = {
  half: 0.82,
  front: 3.5,
  back: 1,
  sill: 8.22,
  eave: 9.4,
  peak: 10.05,
};
export function estateDormers(): Part[] {
  return DORMER_X.flatMap((x, i) => {
    const id = `house:dormer:${i}`;
    return [
      {
        id,
        parent: 'house',
        origin: point(x),
        anchors: { ridge: point(0, D.front, D.peak) },
        shapes: [
          ...dormerFront(),
          ...dormerCheeks(),
          ...dormerRoof(),
          ...dormerTrim(),
        ],
      },
      workerOpening(
        id,
        'window',
        { x: 0, z: 0, width: 0.96, height: 1.04 },
        { flowers: false, origin: point(0, D.front, D.sill) },
      ),
    ];
  });
}
const frontBox = (x: number, z: number, w: number, h: number) =>
  box(x, D.front - 0.12, z, w, 0.12, h, 0xa06b50, 'hutBrick');
function dormerFront() {
  const bottom = estateRoofZ(D.front);
  return [
    frontBox(-D.half, bottom, 1.64, D.sill - bottom),
    ...[-D.half, 0.48].map((x) => frontBox(x, D.sill, 0.34, D.eave - D.sill)),
    frontBox(-0.48, D.sill + 1.04, 0.96, D.eave - D.sill - 1.04),
    surface(
      [
        point(-D.half, D.front, D.eave),
        point(D.half, D.front, D.eave),
        point(0, D.front, D.peak),
      ],
      0xa06b50,
      'hutBrick',
    ),
  ];
}
function dormerCheeks() {
  return [-1, 1].map((s) =>
    surface(
      [
        point(s * D.half, D.front, estateRoofZ(D.front)),
        point(s * D.half, D.front, D.eave),
        point(s * D.half, 1.4921, D.eave),
      ],
      0x975b42,
      'hutRoof',
    ),
  );
}
function dormerRoof() {
  return [-1, 1].flatMap((s) =>
    Array.from({ length: 7 }, (_, i) => {
      const a = i / 7,
        b = (i + 1) / 7;
      const p = (f: number, front: boolean) => {
        const z = D.peak - f * 0.74;
        return point(
          s * f * 0.94,
          front ? 3.56 : ((10.4 - z) * 4.7) / 3.15,
          z + 0.035,
        );
      };
      return surface(
        [p(a, false), p(a, true), p(b, true), p(b, false)],
        0xa2694d,
        'hutRoof',
      );
    }),
  );
}
function dormerTrim() {
  return [
    tube(
      point(0, 0.5223, D.peak + 0.07),
      point(0, 3.56, D.peak + 0.07),
      0.055,
      0x975e43,
      'hutRoof',
    ),
    ...[-1, 1].map((s) =>
      tube(
        point(0, 3.56, D.peak + 0.03),
        point(s * 0.94, 3.56, D.eave - 0.04),
        0.045,
        0xb77a58,
        'platformWood',
      ),
    ),
  ];
}
