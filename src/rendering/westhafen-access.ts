import {
  circularArc,
  composite,
  line,
  offsetSample,
} from '../simulation/geometry';
import { TRACK_GAUGE } from '../simulation/trackwork';
import { point, type Part } from './modular/assembly';
import { box, surface } from './platform-primitives';
import {
  CROSSING_HALF_SPAN as span,
  CROSSING_SURFACE_LEVEL as deck,
} from './road-crossing-ramps';

import { WESTHAFEN_ACCESS } from './westhafen-sites';
const { spacing } = WESTHAFEN_ACCESS;
const turn = Math.PI / 2;
const width = WESTHAFEN_ACCESS.width / 2;
const top = 0.055;
const approach = composite([
  ...circularArc(point(-46, -33.5), 14, Math.PI, -turn),
  line(point(-46, -19.5), point(-7, -19.5)),
  ...circularArc(point(-7, -12.5), 7, -turn, turn),
]);
const exit = composite([
  ...circularArc(point(-21, 11), 21, 0, turn),
  line(point(-21, 32), point(-173, 32)),
]);

function streetEdge(axis: typeof approach) {
  const edge = (offset: number, z: number, start: number) => {
    const n = Math.ceil((axis.length - start) / 1.5);
    return Array.from({ length: n + 1 }, (_, i) => {
      const p = offsetSample(
        axis,
        start + ((axis.length - start) * i) / n,
        offset,
      );
      return point(p.x, p.y, z);
    });
  };
  return edge;
}
function street(axis: typeof approach) {
  const edge = streetEdge(axis);
  const strip = (a: number, b: number, z: number, start = 0) => [
    ...edge(a, z, start),
    ...edge(b, z, start).reverse(),
  ];
  return [
    surface(strip(-width, width, top), 0xa69b8a, 'paving'),
    ...[-1, 1].flatMap((s) => {
      const start = axis === approach && s === 1 ? 11 : 0;
      return [
        surface(
          strip(s * 2.7, s * 3.47, 0.075, start),
          0x897e70,
          'platformStone',
        ),
        surface(
          strip(s * 2.59, s * 2.71, 0.083, start),
          0xc3b29a,
          'platformStone',
        ),
      ];
    }),
  ];
}

function ramp(end: number) {
  const y = end < 0 ? -spacing - span : span;
  const strip = (x: number, b: number, h: number) =>
    surface(
      [
        point(x, y, deck),
        point(b, y, h),
        point(b, end, Math.min(h, top)),
        point(x, end, top),
      ],
      0x998e7c,
      'paving',
    );
  return [
    strip(-width, width, deck),
    strip(-width, -width - 1.1, 0.015),
    strip(width, width + 1.1, 0.015),
  ];
}

function planks(offset: number) {
  const rail = TRACK_GAUGE / 2;
  return [
    [-span, -rail - 0.095],
    [-rail + 0.095, rail - 0.095],
    [rail + 0.095, span],
  ].flatMap(([a, b]) => {
    const count = Math.ceil((b - a) / 0.24);
    const step = (b - a) / count;
    return Array.from({ length: count }, (_, i) =>
      box(
        -width,
        offset + a + i * step,
        deck - 0.1,
        width * 2,
        step - 0.009,
        0.1,
        i % 2 ? 0x75614e : 0x695846,
        'platformWeatheredWood',
      ),
    );
  });
}

export function accessParts(): Part[] {
  return [
    {
      id: 'westhafen:access',
      origin: point(),
      shapes: [
        ...street(approach),
        ...ramp(-12.5),
        ...planks(-spacing),
        box(
          -width,
          span - spacing,
          deck - 0.1,
          2 * width,
          spacing - 2 * span,
          0.1,
          0x77614e,
          'platformWeatheredWood',
        ),
        ...planks(0),
        ...ramp(11),
        ...street(exit),
        ...yardLane(),
      ],
    },
  ];
}

function yardLane() {
  return [
    box(
      -507,
      32 - width,
      0.039,
      334,
      2 * width,
      top - 0.039,
      0x948877,
      'paving',
    ),
    ...[-1, 1].map((s) =>
      box(
        -507,
        32 + s * 3.25 - 0.13,
        top,
        334,
        0.26,
        0.008,
        0x756e63,
        'platformStone',
      ),
    ),
  ];
}
