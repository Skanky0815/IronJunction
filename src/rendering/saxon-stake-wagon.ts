import { flatInside, FLAT_INTERIOR_GRAY } from './flat-wagon-interior';
import {
  flatWagonPart as part,
  FLAT_BLACK as iron,
  FLAT_RED as red,
  type FlatWagonSpec,
} from './flat-wagon-spec';
import { point, type Part } from './modular/assembly';
import { box, tube } from './platform-primitives';

const sides = [-1, 1];
const top = 2.005;
const plank = 0.78 / 4;

export function saxonBody(s: FlatWagonSpec) {
  const { halfWidth: w, halfDeck: l } = s;
  return [
    part('deck', [
      box(
        -l,
        -w,
        1.26,
        2 * l,
        2 * w,
        0.04,
        FLAT_INTERIOR_GRAY,
        'wagonInteriorWood',
      ),
    ]),
    ...sides.flatMap((d) => [
      part('side-wall:' + d, sidePanel(s, d)),
      part('end-wall:' + d, endPanel(s, d)),
      ...Array.from({ length: s.stakes }, (_, i) => stake(s, d, i)),
    ]),
  ].map((p) => ({
    ...p,
    origin: point(p.origin.x - s.bodyShift, p.origin.y, p.origin.z),
  }));
}

function sidePanel(s: FlatWagonSpec, d: number) {
  const y = d * s.halfWidth,
    l = s.halfDeck;
  return [
    ...Array.from({ length: 4 }, (_, i) =>
      flatInside(
        box(
          -l,
          y - 0.035,
          top - (i + 1) * plank,
          2 * l,
          0.07,
          plank - 0.004,
          red,
          'coachPaint',
        ),
        d > 0 ? 'yMin' : 'yMax',
      ),
    ),
    ...fittings(y, d),
    box(-l, y - 0.041, top - 0.024, l * 2, 0.082, 0.024, 0x693b2e),
  ];
}

function endPanel(s: FlatWagonSpec, d: number) {
  const x = d * (s.halfDeck - 0.019),
    w = s.halfWidth - 0.035;
  return [
    ...Array.from({ length: 4 }, (_, i) =>
      flatInside(
        box(
          x - 0.019,
          -w,
          top - (i + 1) * plank,
          0.038,
          w * 2,
          plank - 0.004,
          red,
          'coachPaint',
        ),
        d > 0 ? 'xMin' : 'xMax',
      ),
    ),
    ...endStakes(x, d),
  ];
}

function stake(s: FlatWagonSpec, d: number, i: number) {
  const x = [-4.3, -3.38, -2.42, -1.49, -0.01, 1.43, 2.37, 3.36, 4.36][i];
  return part(
    'stake:' + d + ':' + i,
    [
      box(-0.122, -0.055, 0.99, 0.244, 0.11, 2.205, red, 'coachPaint'),
      box(-0.145, -0.077, 0.97, 0.29, 0.154, 0.25, iron),
      box(-0.145, -0.08, 1.185, 0.29, 0.16, 0.035, 0x55554a),
      tube(point(0, 0, 1.01), point(0, -d * 0.27, 0.94), 0.025, iron),
    ],
    point(x, d * (s.halfWidth + 0.096)),
  );
}

function fittings(y: number, d: number) {
  return [
    ...[
      -4.92, -3.95, -3.02, -2.12, -1.16, -0.51, 0.78, 1.73, 2.7, 3.72, 4.92,
    ].flatMap((x) => [
      box(x - 0.035, y + d * 0.05 - 0.015, 1.225, 0.07, 0.03, 0.78, 0x60372d),
      box(x - 0.067, y + d * 0.06 - 0.022, 1.22, 0.134, 0.044, 0.046, iron),
    ]),
    ...[-0.51, 0.78].map((x) =>
      box(x - 0.08, y + d * 0.077 - 0.015, 1.9, 0.16, 0.03, 0.054, iron),
    ),
  ];
}
function endStakes(x: number, d: number) {
  return [-0.85, 0.85].map((y) =>
    box(
      x + d * 0.065 - 0.045,
      y - 0.07,
      1.22,
      0.09,
      0.14,
      d < 0 ? 1.975 : 0.785,
      red,
      'coachPaint',
    ),
  );
}

const greyPaint = new Map([
  [red, 0x939995],
  [0x693b2e, 0x636b69],
  [0x60372d, 0x68706e],
  [0x613b30, 0x626765],
]);

export function saxonGrey(p: Part): Part {
  if (p.id === 'flat:frame')
    return {
      ...p,
      shapes: p.shapes.map((shape) => ({ ...shape, color: 0x747b79 })),
    };
  if (!/^flat:(side-wall|end-wall|stake|cab-)/.test(p.id)) return p;
  return {
    ...p,
    shapes: p.shapes.map((shape) => {
      const color = greyPaint.get(shape.color);
      return color === undefined ? shape : { ...shape, color };
    }),
  };
}

export function rmPaint(p: Part, early: boolean): Part {
  if (!/^flat:(side-wall|end-wall|stake|cab-)/.test(p.id)) return p;
  const body = early ? 0x684839 : 0x814134;
  const stake = p.id.startsWith('flat:stake:');
  return {
    ...p,
    shapes: p.shapes.map((shape) => {
      if (shape.color === red)
        return {
          ...shape,
          color: stake && early ? 0x473b31 : body,
          material: 'wagonWood' as const,
        };
      if (shape.color === 0x60372d || shape.color === 0x693b2e)
        return { ...shape, color: early ? iron : 0x522e24 };
      return shape;
    }),
  };
}
