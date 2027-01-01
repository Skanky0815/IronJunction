import { bayMixed, type MixedKey } from '../shared/bay-mixed';
import { bayGreen } from './bay-express';
import { point as p, type Part, type Vec3 } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { glazed, sideWallWithOpening, WAGON_GLASS } from './wagon-glass';
import { localParcels } from './bay-post-fittings';
import { wagonLegends } from './goods-wagon-lettering';
import type { Container } from './scene';
import type { WagonPlate } from './goods-wagon-plates';
import { roofPaint } from './local-roof-cap';

const iron = 0x232521,
  trim = 0x2d422c,
  ends = [-1, 1];
const part = (id: string, shapes: Part['shapes'], origin = p()): Part => ({
  id: 'local:' + id,
  parent: 'local',
  shapes,
  origin,
});
function casement(s: number, x: number) {
  const middle = x === 0,
    y = s * (middle ? 1.596 : 1.524),
    r = middle ? 0.25 : 0.21;
  return [
    glazed(box(x - r, y - 0.01, 2.09, 2 * r, 0.02, 0.86, WAGON_GLASS)),
    ...ends.map((e) =>
      box(x + e * r - 0.018, y - 0.036, 2.05, 0.036, 0.072, 0.94, 0xaf8346),
    ),
    ...[2.05, 2.95].map((z) =>
      box(x - r, y - 0.037, z, 2 * r, 0.074, 0.04, 0xc09858),
    ),
  ];
}
function windows(s: number) {
  const fields = bayMixed.bayCig.centers;
  return [
    ...sideWallWithOpening(
      {
        at: s * 1.51 - 0.04,
        depth: 0.08,
        from: -3.625,
        to: 3.625,
        bottom: 1.13,
        top: 3.15,
        color: bayGreen,
        material: 'coachPaint',
      },
      fields.map((x) => ({
        from: x - 0.21,
        to: x + 0.21,
        bottom: 2.09,
        top: 2.95,
      })),
    ),
    ...fields.flatMap((x) => casement(s, x)),
    ...centralWindow(s),
  ];
}
function centralWindow(s: number) {
  return sideWallWithOpening(
    {
      at: s * 1.58 - 0.03,
      depth: 0.06,
      from: -0.8,
      to: 0.8,
      bottom: 1.21,
      top: 3.105,
      color: bayGreen,
      material: 'coachPaint',
    },
    [{ from: -0.25, to: 0.25, bottom: 2.09, top: 2.95 }],
  );
}
export function mixedBoard(s: number, a: number, b: number, y: number) {
  return [
    box(a, s * y - 0.12, 0.76, b - a, 0.24, 0.052, 0x645344, 'timber'),
    ...Array.from(
      { length: 6 },
      (_, i) => a + 0.12 + ((b - a - 0.24) * i) / 5,
    ).map((x) => tube(p(x, s * 1.22, 1.15), p(x, s * y, 0.76), 0.026, iron)),
  ];
}
function inserts(s: number) {
  return [-2.9, -1.45, 1.45, 2.9].flatMap((x) => [
    box(
      x - 0.22,
      s * 1.554 - 0.012,
      2.08,
      0.44,
      0.024,
      0.9,
      0x50684c,
      'coachPaint',
    ),
    ...[2.075, 2.95].map((z) =>
      box(x - 0.235, s * 1.565 - 0.014, z, 0.47, 0.028, 0.035, trim),
    ),
  ]);
}
export function mixedWall(passenger: boolean, s: number) {
  return [
    ...(passenger ? windows(s) : closedWindows(s)),
    ...ends.flatMap((e) =>
      [0.86, 1.17, 1.74, 2.62, 3.18, 3.59].map((x) =>
        box(e * x - 0.024, s * 1.565 - 0.016, 1.13, 0.048, 0.032, 2.02, trim),
      ),
    ),
    ...mixedBoard(s, -3.62, 3.62, 1.59),
    ...[1.16, 3.06].map((z) =>
      box(-2.51, s * 1.608 - 0.022, z, 3.39, 0.044, 0.045, iron),
    ),
  ];
}
export function mixedSlider(s: number, y: number, color: number, fast = false) {
  const at = (d: number) => s * (y + d);
  return part('load:' + s, [
    box(
      -0.8,
      at(0) - 0.036,
      1.18,
      1.6,
      0.072,
      1.89,
      color,
      fast ? 'wagonWood' : 'coachPaint',
    ),
    ...ends.map((e) =>
      box(e * 0.763 - 0.033, at(0.048) - 0.02, 1.18, 0.066, 0.04, 1.89, iron),
    ),
    ...[1.2, 3].map((z) =>
      box(-0.75, at(0.05) - 0.02, z, 1.5, 0.04, 0.062, iron),
    ),
    tube(p(0.63, at(0.092), 1.58), p(0.63, at(0.092), 2), 0.024, iron),
    box(0.51, at(0.09) - 0.02, 1.81, 0.36, 0.04, 0.054, iron),
    ...(fast
      ? [tube(p(-0.74, at(0.05), 1.24), p(0.74, at(0.05), 3.02), 0.032, iron)]
      : []),
  ]);
}
export function mixedFreight(loaded: boolean) {
  return [
    ...ends.map((s) => mixedSlider(s, 1.634, bayGreen)),
    ...(loaded ? localParcels() : []),
  ];
}
export function mixedEnd(e: number, h: number) {
  return [
    part('end:' + e, [
      box(
        e * (h - 0.045) - 0.045,
        -1.47,
        1.18,
        0.09,
        2.94,
        1.96,
        bayGreen,
        'coachPaint',
      ),
      ...[-1.42, -0.42, 0.42, 1.42].map((y) =>
        box(e * h - 0.024, y - 0.034, 1.18, 0.048, 0.068, 1.96, trim),
      ),
    ]),
  ];
}
export function mixedRoof(parts: Part[], passenger: boolean) {
  return parts.map((item) => {
    if (!item.id.endsWith(':roof')) return item;
    const shapes = item.shapes.map((shape) =>
      shape.color === roofPaint ? { ...shape, color: 0x454642 } : shape,
    );
    const boards = passenger
      ? [
          [-3.4, 3.23],
          [0.17, 3.23],
        ]
      : [[-3.5, 7]];
    return {
      ...item,
      shapes: [
        ...shapes,
        ...boards.map(([x, w]) =>
          box(x, -0.115, 3.556, w, 0.23, 0.034, 0x514b42, 'timber'),
        ),
      ],
    };
  });
}
export function mixedMarks(a: Record<string, Vec3>) {
  a.cargo = p(0, 0, 1.22);
  for (const s of ends) {
    delete a['door:' + s];
    a['loading:0:' + s] = p(0, s * 1.55, 1.22);
    a['work:' + s] = p(0, s * 2.08);
  }
}
export function mixedSigns(
  car: Container,
  angle: number,
  flat: boolean,
  key: MixedKey,
  number: string,
) {
  const signs = mixedPlates(key === 'bayNwl', number);
  if (key === 'bayCig')
    for (const e of ends)
      signs.push(plateText(false)(e * 2.9, 1.92, ['3'], 0.206));
  wagonLegends(car, angle, flat, signs).mount();
}
function plateText(fast: boolean) {
  const ink = fast ? 0xfff0d7 : 0xf5d58b,
    y = fast ? 1.4 : 1.565;
  return (x: number, z: number, lines: string[], size: number): WagonPlate => ({
    x,
    reverseX: -x,
    y,
    z,
    ink,
    height: 0,
    mark: null,
    caption: { district: '', lines, size },
  });
}
function mixedPlates(fast: boolean, number: string): WagonPlate[] {
  const text = plateText(fast);
  const name = text(
    fast ? -2.71 : 2.18,
    fast ? 2.36 : 2.86,
    ['München', number.replace(' ', ''), fast ? 'Nwl' : 'Nmi'],
    0.135,
  );
  const data = text(
    fast ? -3.67 : -2.18,
    2.74,
    fast
      ? ['Radst. 7,30 m', 'Ladefl. 26,5 m²']
      : ['Radst. 5,50 m', 'Ladegew. 15000 kg'],
    0.082,
  );
  return fast
    ? [{ ...name, mark: 'bayern', height: 0.32 }, data]
    : [name, data, crest, ...frameSigns(number)];
}
function frameSigns(number: string) {
  const text = plateText(false);
  return [
    text(-1.6, 1.1, ['Radst. 5,50 m'], 0.076),
    text(1.6, 1.1, ['K.Bay.Sts.B.   ' + number + '   Nmi'], 0.076),
  ].map((sign) => ({ ...sign, y: 1.071 }));
}
const crest: WagonPlate = {
  mark: 'bayern',
  height: 0.285,
  x: 1.45,
  reverseX: -1.45,
  y: 1.56,
  z: 1.71,
};
function closedWindows(s: number) {
  return [
    ...ends.map((e) =>
      box(
        e < 0 ? -3.625 : 0.75,
        s * 1.51 - 0.04,
        1.13,
        2.875,
        0.08,
        2.02,
        bayGreen,
        'coachPaint',
      ),
    ),
    box(-0.75, s * 1.51 - 0.04, 3.055, 1.5, 0.08, 0.095, bayGreen),
    ...inserts(s),
  ];
}
