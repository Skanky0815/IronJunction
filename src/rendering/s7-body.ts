import { S7 as g } from '../shared/s3-geometry';
import { G3 as c, g3Part } from './g3-spec';
import { point as p } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
import { panelContour } from './prussian-panel';
import { cabWindow } from './s3-cab-window';
import { expressRoof } from './s3-body';
import { interior } from './s3-interior';
import { paintedInside } from './cab-interior';
import { uprightRevolve, sidePrism } from './g3-shapes';
import { BOILER_RING_WIDTH, boilerRing } from './boiler-ring';
import { coal } from './s3-tender';
import { line } from './s3-frame';

const sides = [-1, 1];
export function atlanticCab() {
  return [
    ...interior(),
    ...sides.map(wall),
    g3Part('cab', [
      ...expressRoof(-3.19),
      ...paintedInside(
        [
          box(-0.38, -1.33, 1.21, 0.06, 2.66, 1.237, c.green),
          box(-0.38, -0.694, 2.447, 0.06, 1.388, 0.806, c.green),
        ],
        'xMin',
      ),
      tube(p(-0.85, 0, 3.64), p(-0.85, 0, 3.87), 0.047, c.black),
      ...eaves(),
    ]),
  ];
}
function wall(s: number) {
  const y = s * 1.33;
  const panel = (x: number, w: number, z: number, h: number) =>
    box(x, y - 0.02, z, w, 0.04, h, c.green);
  return g3Part('cab-wall:' + s, [
    ...paintedInside(
      [
        panel(-1.86, 1.54, 1.21, 1.237),
        panel(-1.86, 1.54, 3.253, 0.13),
        panel(-1.86, 0.29, 2.447, 0.806),
        panel(-1.17, 0.13, 2.447, 0.806),
        panel(-0.64, 0.32, 2.447, 0.806),
      ],
      s > 0 ? 'yMin' : 'yMax',
    ),
    ...cabWindow(-1.37, s, false, false, false, 0.4),
    ...cabWindow(-0.84, s, false, true, false, 0.4),
    ...cabPanel(s),
    tube(p(-1.86, y, 1.24), p(-1.86, y, 2.4), 0.021, c.brass),
    box(-1.86, y - 0.032, 2.385, 1.54, 0.064, 0.04, c.greenLight),
  ]);
}
export function atlanticBoiler() {
  const at = (x: number) => p(x, 0, 2.46);
  return g3Part('boiler', [
    tube(at(0.68), at(4.71), 0.785, c.green),
    tube(at(4.71), at(6.75), 0.811, c.black),
    ...[0.68, 2.02, 3.41].map((x) =>
      boilerRing(x, { boilerZ: 2.46, boilerRadius: 0.785 }),
    ),
    ...[4.7, 6.69].map((x) =>
      tube(at(x), at(x + BOILER_RING_WIDTH), 0.83, c.black),
    ),
    ...firebox(),
    ...domes(),
    ...stack(),
    box(g.sand.x - 0.31, -0.32, 3.15, 0.62, 0.64, 0.33, c.black),
    tube(p(g.valve.x, 0, 3.18), p(g.valve.x, 0, 3.47), 0.15, c.green),
    ...sides.map((s) =>
      tube(
        p(g.valve.x, s * 0.12, 3.45),
        p(g.valve.x, s * 0.12, g.valve.z),
        0.046,
        c.brass,
      ),
    ),
  ]);
}
export function atlanticTender(back: number) {
  return g3Part(
    'tender-body',
    [
      box(back, -1.32, 1.21, -2.65 - back, 2.64, 1.16, c.green),
      box(back, -1.27, 2.37, -7.02 - back, 2.54, 0.27, c.green),
      box(-3.19, -1.27, 2.37, 0.54, 2.54, 0.12, c.green),
      ...sides.flatMap((s) => tenderWall(s, back)),
    ],
    'tender',
  );
}
function tenderWall(s: number, back: number) {
  const y = s * 1.344;
  const top: [number, number][] = [
    [back, 2.64],
    [-3.61, 2.64],
    [-3.35, 2.61],
    [-2.96, 2.49],
    [-2.65, 2.45],
  ];
  return [
    ...sidePrism(
      [...top, [-2.65, 1.21], [back, 1.21]],
      y - 0.023,
      y + 0.023,
      c.green,
    ),
    ...line(top, y, c.greenLight, 0.024),
    ...tenderRail(back, s),
    box(-2.65, y - 0.033, 1.21, 0.42, 0.066, 1.05, c.green),
    tube(p(-2.24, y, 1.23), p(-2.24, y, 2.33), 0.019, c.black),
    tube(p(-2.66, y, 2.32), p(-2.24, y, 2.32), 0.019, c.black),
    ...coal(s, true),
  ];
}

function eaves() {
  return [
    ...sides.flatMap((s) => [
      ...cabWindow(0, s, true, true),
      box(-3.17, s * 1.325 - 0.03, 3.28, 2.85, 0.06, 0.11, c.green),
      ...sidePrism(
        [
          [-2.25, 3.29],
          [-1.85, 3.29],
          [-1.85, 2.91],
          [-1.91, 3.11],
          [-2.03, 3.23],
        ],
        s * 1.33 - 0.026,
        s * 1.33 + 0.026,
        c.green,
      ),
    ]),
  ];
}

function cabPanel(s: number) {
  return [
    ...panelContour(
      [
        [-1.76, 1.41],
        [-1.76, 2.23],
        [-1.68, 2.31],
        [-0.51, 2.31],
        [-0.43, 2.23],
        [-0.43, 1.41],
        [-0.51, 1.33],
        [-1.68, 1.33],
      ],
      s * 1.354,
      0.047,
    ),
  ];
}

function domes() {
  return [
    ...uprightRevolve(
      3.96,
      0,
      [
        [3.1, 0.44],
        [3.27, 0.37],
        [3.9, 0.37],
        [3.99, 0.32],
        [4.03, 0.2],
        [4.04, 0],
      ],
      c.green,
    ),
  ];
}
function stack() {
  return [
    ...uprightRevolve(
      g.chimney.x,
      0,
      [
        [3.19, 0.36],
        [3.31, 0.235],
        [4.14, 0.269],
        [4.16, 0.297],
        [4.2, 0.297],
        [4.2, 0.225],
        [4.05, 0.224],
      ],
      c.black,
    ),
  ];
}

function firebox() {
  const y = 0.806;
  return [
    tube(p(-0.33, 0, 2.46), p(0.69, 0, 2.46), y, c.green),
    ...sidePrism(
      [
        [-0.33, 1.21],
        [-0.33, 2.46],
        [0.69, 2.46],
        [0.32, 1.21],
      ],
      -y,
      y,
      c.green,
    ),
    ...sides.flatMap(fireboxDetail),
  ];
}

function fireboxDetail(s: number) {
  const y = s * 0.81;
  const rows = Array.from({ length: 10 }, (_, i) => {
    const z = 1.3 + i * 0.115;
    const edge = 0.32 + (0.37 * (z - 1.21)) / 1.25;
    return Array.from({ length: 8 }, (_, j) => edge - 0.09 - j * 0.094)
      .filter((x) => x > -0.26)
      .map((x) => {
        const face = [
          p(x - 0.018, y, z),
          p(x, y, z + 0.022),
          p(x + 0.018, y, z),
          p(x, y, z - 0.022),
        ];
        return surface(s > 0 ? face : face.reverse(), c.greenLight);
      });
  });
  return [
    ...rows.flat(),
    tube(p(0.32, y, 1.21), p(0.69, y, 2.46), 0.015, c.greenLight),
    tube(p(0.02, y, 2.52), p(0.02, s * 0.857, 2.52), 0.093, c.greenLight),
    tube(p(0.02, s * 0.856, 2.52), p(0.02, s * 0.876, 2.52), 0.056, c.green),
  ];
}

function tenderRail(back: number, s: number) {
  return line(
    [
      [back, 2.34],
      [-5.21, 2.34],
      [-3.48, 1.79],
      [-2.65, 1.79],
    ],
    s * 1.371,
    c.greenLight,
    0.022,
  );
}
