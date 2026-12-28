import { saxonCc } from './cc-spec';
import { saxonRoof } from './sax-c4';
import { point } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
import { barrelRoofHeight, roofEndCap } from './compartment-coach-roof-profile';
import { ccPart, ccCells, ccColor, ccDimensions } from './cc-spec';
import type { CcCell, CcVariant } from './cc-spec';

export function ccRoofs(variant: CcVariant) {
  const cells = ccCells(variant),
    extra = ccDimensions(variant).extension;
  if (saxonCc(variant))
    return saxonRoof(
      cells,
      barrel(-8.68 - extra, 7.74 + extra, 1.52, 3.36, 0.28),
      variant === 'saxOne',
      extra,
    );
  return [
    ccPart('roof', barrel(-8.68 - extra, 7.74 + extra, 1.52, 3.36, 0.28)),
    ccPart(
      'clerestory-roof',
      barrel(-8.68 - extra, 7.74 + extra, 0.57, 3.92, 0.06),
    ),
    ccPart('clerestory', [
      ...[-1, 1].flatMap((side) => upperSide(cells, side, extra)),
      ...cells.map((c) =>
        tube(point(c.x, 0, 3.96), point(c.x, 0, 4.055), 0.045, 0xc8b994),
      ),
      ...upperEnd(-8.55 - extra, cells[0].class),
      ...upperEnd(7.68 + extra, cells.at(-1)!.class),
    ]),
  ];
}
function upperSide(cells: CcCell[], side: number, extra: number) {
  const y = side * 0.51 - 0.025;
  return [
    ...cells.map((c) =>
      box(c.start, y, 3.59, c.width, 0.05, 0.32, c.color, 'coachPaint'),
    ),
    ...upperGlazing(side, extra),
    box(
      -8.55 - extra,
      y,
      3.59,
      cells[0].start + 8.55 + extra,
      0.05,
      0.32,
      cells[0].color,
      'coachPaint',
    ),
    ...upperLastPanel(cells.at(-1)!, y, extra),
  ];
}
function upperGlazing(side: number, extra: number) {
  return [
    ...Array.from({ length: extra > 0 ? 26 : 24 }, (_, i) =>
      box(
        -8.56 - extra + i * 0.67,
        side * 0.54 - 0.014,
        3.65,
        0.5,
        0.028,
        0.19,
        0x78918f,
      ),
    ),
    ...Array.from({ length: 9 }, (_, i) =>
      tube(
        point(-7.75 + i * 1.76, side * 0.58, 3.68),
        point(-7.75 + i * 1.76, side * 0.66, 3.68),
        0.06,
        0x303b32,
      ),
    ),
  ];
}
function upperEnd(x: number, klass: string) {
  const color = ccColor(klass);
  return [
    ...roofEndCap(x, 0.06, 0.51, 3.92, 0.57, 0.06, color),
    box(x, -0.51, 3.59, 0.06, 1.02, 0.33, color, 'coachPaint'),
  ];
}
function barrel(
  start: number,
  end: number,
  half: number,
  z: number,
  rise: number,
) {
  return Array.from({ length: 12 }, (_, i) => {
    const y = -half + (i * half) / 6,
      next = y + half / 6;
    const h = (v: number) => barrelRoofHeight(v, half, z, rise) + 0.02;
    const top = [
      point(start, y, h(y)),
      point(end, y, h(y)),
      point(end, next, h(next)),
      point(start, next, h(next)),
    ];
    return roofTile(top);
  }).flat();
}

function upperLastPanel(c: CcCell, y: number, extra: number) {
  const x = c.start + c.width,
    width = 7.74 + extra - x;
  return width > 1e-6
    ? [box(x, y, 3.59, width, 0.05, 0.32, c.color, 'coachPaint')]
    : [];
}

function roofTile(top: ReturnType<typeof point>[]) {
  const bottom = top.map((p) => point(p.x, p.y, p.z - 0.025));
  return [
    surface(top, 0xd9c7a2, 'coachRoof'),
    surface(bottom.toReversed(), 0xd9c7a2, 'coachRoof'),
    ...top.map((p, j) =>
      surface(
        [p, bottom[j], bottom[(j + 1) % 4], top[(j + 1) % 4]],
        0xd9c7a2,
        'coachRoof',
      ),
    ),
  ];
}
