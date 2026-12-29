import { COACH_LIVERIES } from './compartment-coach-spec';
import { ccPart, sax3322Green, type CcCell } from './cc-spec';
import { point as p, type Part } from './modular/assembly';
import { box, tube } from './platform-primitives';
const dark = 0x2d352d;
export function saxonFinish(parts: Part[], brown = false) {
  return parts.map((part) => ({
    ...part,
    shapes: [
      ...part.shapes.map((shape) => {
        const color = shape.color;
        if (brown && (color === 0xc9c5af || color === 0x343e31))
          return { ...shape, color: 0x362b24 };
        if (brown && color === sax3322Green)
          return { ...shape, color: 0x805337 };
        if (color === COACH_LIVERIES.c3.color)
          return { ...shape, color: sax3322Green };
        if (color === 0xc9ae61) return { ...shape, color: dark };
        if (color === 0xd9c7a2)
          return { ...shape, color: 0x858681, material: 'wagonRoof' as const };
        return shape;
      }),
    ],
  }));
}
export function saxonRoof(
  cells: CcCell[],
  roof: Part['shapes'],
  walkway: boolean,
  extra: number,
) {
  return [
    ccPart('roof', roof),
    ...(walkway
      ? [
          ccPart(
            'roof-guides',
            [-1, 1].map((s) => guide(s, extra)),
          ),
        ]
      : []),
    ccPart('ventilators', cells.flatMap(vent)),
    ...[-1, 1].map((s) =>
      ccPart(
        'side-detail:' + s,
        cells.flatMap((c, i) => details(c, s, cells[i - 1]?.abort)),
      ),
    ),
  ];
}
function details(c: CcCell, s: number, afterToilet: boolean) {
  const y = s * 1.485;
  if (c.abort)
    return [box(c.x - 0.31, y - 0.015, 3.08, 0.62, 0.03, 0.255, dark)];
  return [
    box(c.x - 0.39, y - 0.025, 3.07, 0.78, 0.05, 0.044, dark),

    ...(c.index === 0 || afterToilet
      ? []
      : [
          box(
            c.start - 0.2,
            y - 0.014,
            1.96,
            0.4,
            0.028,
            0.079,
            c.index > 6 ? 0x85352b : 0xc9c5af,
          ),
        ]),
  ];
}

function vent(c: CcCell): Part['shapes'] {
  return c.abort
    ? [
        box(c.x - 0.34, -0.41, 3.61, 0.68, 0.82, 0.11, 0x646862),
        ...[-1, 1].map((s) =>
          box(c.x - 0.27, s * 0.41 - 0.012, 3.65, 0.54, 0.024, 0.045, dark),
        ),
      ]
    : [
        tube(p(c.x, 0, 3.645), p(c.x, 0, 3.77), 0.065, dark),
        tube(p(c.x, 0, 3.755), p(c.x, 0, 3.815), 0.1, dark),
      ];
}

function guide(side: number, extra: number) {
  return box(
    -8.6 - extra,
    side * 0.52 - 0.017,
    3.62,
    16.25 + 2 * extra,
    0.034,
    0.055,
    0x676b69,
  );
}
