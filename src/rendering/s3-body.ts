import { gerdaWindows, gerdaBoiler } from './s52o-body';
import { passengerPipes } from './p41o-pipes';
import { panelContour } from './prussian-panel';
import { hartmannFirebox, hartmannJoint } from './viiiv1-firebox';
import { passengerBands, passengerFittings } from './p42-fittings';
import { compoundLid } from './s101-fittings';
import { tenCab } from './s10-details';
import { tenEngine } from './s10-boiler';
import { cologneEngine } from './s6-boiler';
import { bracket, chimney, dome, s3Pump } from './s3-domes';
import { gerdaFittings } from './s52o-fittings';
import { halleFittings } from './s52-fittings';
import { pump, s4Fittings } from './s4-smokebox';
import { boilerRing, BOILER_RING_WIDTH } from './boiler-ring';
import { paintedInside } from './cab-interior';
import { interior } from './s3-interior';
import {
  S51,
  type ExpressKey,
  expressGeometry,
  s3LampStand,
} from '../shared/s3-geometry';
import { point } from './modular/assembly';
import { box, tube, surface } from './platform-primitives';
import { G3 as c, g3Part } from './g3-spec';
import { uprightRevolve } from './g3-shapes';
import { line } from './s3-frame';
import { smokeboxFittings } from './g3-smokebox';
import { squareHandleLamp } from './loco-lamp-shapes';
import { cabWindow, cabWindowZ } from './s3-cab-window';
import { turned } from './s9-hatches';
const sides = [-1, 1];
function wall(s: number, shortFrontWindow: boolean) {
  const y = s * 1.33;
  const panel = (x: number, w: number, z: number, h: number) =>
    box(x, y - 0.02, z, w, 0.04, h, c.green);
  return paintedInside(
    [
      panel(-2.04, 1.72, 1.61, 0.837),
      panel(-2.04, 0.59, 1.22, 0.39),
      panel(-2.04, 1.72, 3.253, 0.13),
      ...(shortFrontWindow
        ? [panel(-1.14, 0.59, cabWindowZ(3.253), 3.253 - cabWindowZ(3.253))]
        : []),
      ...[-2.04, -1.23, -0.55].map((x, i) =>
        panel(x, [0.22, 0.09, 0.23][i], 2.447, 0.806),
      ),
    ],
    s > 0 ? 'yMin' : 'yMax',
  );
}
function wallShapes(
  s: number,
  hot: boolean,
  shortFrontWindow: boolean,
  gerda: boolean,
) {
  const y = s * 1.33;
  return g3Part('cab-wall:' + s, [
    ...wall(s, shortFrontWindow),
    ...(gerda
      ? gerdaWindows(s)
      : [
          ...cabWindow(-1.525, s, false, false),
          ...cabWindow(-0.845, s, false, true, shortFrontWindow),
        ]),
    ...(hot ? [] : cabLining(s)),
    surface(
      [
        point(-1.45, y, 1.21),
        point(s > 0 ? -1.45 : -0.91, y, 1.61),
        point(s > 0 ? -0.91 : -1.45, y, 1.61),
      ],
      c.green,
    ),
    box(-0.38, s * 1.302 - 0.044, 2.447, 0.06, 0.088, 0.806, c.green),
    ...cabWindow(0, s, true, true),
    tube(point(-2.04, y, 1.3), point(-2.04, y, 2.39), 0.022, c.brass),
  ]);
}
function cabLining(s: number) {
  return [
    ...panelContour(
      [
        [-1.96, 1.32],
        [-1.96, 2.37],
        [-0.4, 2.37],
        [-0.4, 1.68],
        [-0.95, 1.68],
        [-1.12, 1.61],
        [-1.41, 1.32],
      ],
      s * 1.354,
    ),
    ...line(
      [
        [-2.04, 2.405],
        [-0.32, 2.405],
      ],
      s * 1.354,
      c.black,
      0.023,
    ),
  ];
}
function roof() {
  const z = (y: number) => 3.68 - 0.31 * (y / 1.41) ** 2;
  const at = (i: number, x: number) => {
    const y = (i * 2.82) / 16 - 1.41;
    return point(x, y, z(y));
  };
  return Array.from({ length: 16 }, (_, i) => [
    surface(
      [at(i, -3.04), at(i, -0.23), at(i + 1, -0.23), at(i + 1, -3.04)],
      c.roof,
    ),
    surface(
      [
        at(i + 1, -0.32),
        at(i, -0.32),
        point(-0.32, at(i, 0).y, 3.25),
        point(-0.32, at(i + 1, 0).y, 3.25),
      ],
      c.green,
    ),
    ...[-3.04, -0.23].map((x) => tube(at(i, x), at(i + 1, x), 0.026, c.black)),
  ]).flat();
}
function cab(hot: boolean, shortFrontWindow = false, gerda = false) {
  return [
    ...sides.map((s) => wallShapes(s, hot, shortFrontWindow, gerda)),
    ...interior(),
    g3Part('cab', [
      ...paintedInside(
        [
          box(-0.38, -1.33, 1.6, 0.06, 2.66, 0.847, c.green),
          box(-0.38, -0.694, 2.447, 0.06, 1.388, 0.806, c.green),
        ],
        'xMin',
      ),
      ...roof(),
      ...sides.flatMap(bracket),
      tube(point(-1.25, 0, 3.6), point(-1.25, 0, 3.89), 0.049, c.black),
    ]),
  ];
}
export function boiler(family: ExpressKey, smokeStart = 5.36) {
  const hot = family === 's4',
    halle = family === 's52',
    radius = halle ? 0.771 : 0.704,
    smoke = halle ? 0.788 : 0.72;
  const short = family === 'p41o';
  const seam = short ? 4.36 : hot ? 4.97 : halle ? 5.19 : smokeStart,
    front = short ? 5.5 : hot ? 7.0 : 6.5;
  const at = (x: number) => point(x, 0, 2.26);
  const saxon = family === 'viiiv1';
  const rings = [1.55, 2.77, 4.05, seam - 0.02, front - 0.03];
  if (!saxon) rings.unshift(0.57);
  return g3Part('boiler', [
    tube(at(saxon ? hartmannJoint : -0.34), at(seam), radius, c.green),
    tube(at(seam), at(front), smoke, c.black),
    ...(saxon
      ? hartmannFirebox(radius)
      : [box(-0.32, -0.646, 1.24, 1.82, 1.292, 1.04, c.green)]),
    ...rings.map((x) =>
      boilerRing(x - BOILER_RING_WIDTH / 2, {
        boilerZ: 2.26,
        boilerRadius: x >= seam - 0.03 ? smoke : radius,
      }),
    ),
    ...(family === 'p42' || family === 'p41' ? passengerBands() : []),
    ...boilerTop(family),
  ]);
}
const domeX: Partial<Record<ExpressKey, number>> = {
  viiiv1: 4.38,
  p41: 3.61,
  p42: 3.78,
  s52: 4.46,
  s51: 2.26,
  s4: 4.22,
};
function boilerTop(family: ExpressKey) {
  const hot = family === 's4',
    hannover = family === 's51',
    halle = family === 's52';
  return [
    ...chimney(expressGeometry[family].chimney.x),
    ...(family === 'p41o' ? [] : dome(domeX[family] ?? 3.38)),
    ...sandBox(family, hannover, halle),
    ...[-0.11, 0.1].map((y) =>
      tube(point(0.04, y, 3.09), point(0.04, y, 3.57), 0.048, c.brass),
    ),
    tube(point(0.04, -0.145, 3.55), point(0.04, 0.145, 3.55), 0.033, c.black),
    tube(point(0.04, 0, 2.89), point(0.04, 0, 3.12), 0.173, c.green),
    ...(family === 'p42' || family === 'p41'
      ? []
      : squareHandleLamp(
          family === 'p41o' ? 5.42 : hot ? 6.93 : 6.42,
          0,
          (halle ? 3.045 : 2.975) + 0.15 + s3LampStand,
          s3LampStand,
        )),
  ];
}
function pipes(s: number, hot: boolean) {
  const y = s * 0.747;
  return g3Part('pipes:' + s, [
    ...line(
      [
        [-0.32, 2.75],
        ...(hot
          ? [[4.89, 2.75]]
          : [
              [5.3, 2.75],
              [5.46, 2.81],
              [6.36, 2.81],
            ]),
      ],
      y,
      c.black,
      0.019,
    ),
    ...feed(s),
    ...rail(s),
    ...[0.13, 1.31, 2.07, 3.45, 4.63, ...(hot ? [] : [5.24, 6.22])].map((x) =>
      tube(point(x, s * 0.48, 2.69), point(x, y, 2.75), 0.017, c.black),
    ),
  ]);
}
function feed(s: number) {
  return [
    ...line(
      [
        [-0.32, 2.64],
        [-0.04, 2.51],
        [3.21, 2.51],
        [3.5, 2.42],
        [4.41, 2.42],
        [4.61, 2.31],
        [4.68, 1.81],
      ],
      s * 0.761,
      c.black,
      0.021,
    ),
  ];
}
function rail(s: number) {
  return [
    ...line(
      [
        [-0.31, 1.97],
        [2.2, 1.97],
        [2.7, 1.81],
        [3.59, 1.81],
      ],
      s * 0.69,
      c.greenLight,
      0.042,
    ),
  ];
}
export function engine(family: ExpressKey, vonBorries = false) {
  if (family === 's52o')
    return [...cab(true, false, true), ...gerdaBoiler(), ...gerdaFittings()];
  if (family === 'p41o') return oldenburgEngine();
  if (family === 's10' || family === 's101')
    return [
      ...tenCab(cab(true, true), family === 's101'),
      ...tenEngine(family, vonBorries),
    ];
  if (family === 's6') return [...cab(false), ...cologneEngine()];
  if (family === 'p42' || family === 'p41') return passengerEngine(family);
  const hot = family === 's4',
    hannover = family === 's51',
    halle = family === 's52';
  return [
    ...cab(family === 'viiiv1' || family.endsWith('o')),
    boiler(family),
    ...(halle
      ? halleFittings()
      : hannover || family === 'viiiv1'
        ? []
        : sides.map((s) => pipes(s, hot))),
    ...door(hot ? 0.5 : 0),
    ...(halle
      ? []
      : hot
        ? s4Fittings()
        : [hannover ? { ...pump(), origin: point(0, 0, -0.21) } : s3Pump()]),
  ];
}
function door(dx: number) {
  return smokeboxFittings().map((p) => ({ ...p, origin: point(dx, 0, 0.38) }));
}
export function lids(sand = 0, water = 0, family: ExpressKey = 's3') {
  const { x, z } = expressGeometry[family].sand,
    w = expressGeometry[family].water.x - 0.355,
    waterZ = expressGeometry[family].water.z - 0.025;
  return [
    turned(
      sandLid(family, x, z),
      point(
        x,
        family === 's51' || family.startsWith('s10') ? -0.307 : -0.345,
        z - 0.045,
      ),
      sand * 1.49,
      'x',
    ),
    family === 's101'
      ? compoundLid(water)
      : turned(
          g3Part(
            'water-lid',
            [box(w, -0.65, waterZ, 0.79, 1.3, 0.03, c.black)],
            'tender',
          ),
          point(w, 0, waterZ),
          water * 1.49,
          'y',
        ),
  ];
}

function sandBox(family: ExpressKey, hannover: boolean, halle: boolean) {
  return hannover
    ? uprightRevolve(
        S51.sand.x,
        0,
        [
          [2.88, 0.36],
          [3, 0.31],
          [3.46, 0.31],
          [3.51, 0.29],
        ],
        c.green,
      )
    : [
        box(
          expressGeometry[family].sand.x - 0.31,
          -0.32,
          2.86,
          0.62,
          0.64,
          family === 'viiiv1' ? 0.72 : halle ? 0.51 : 0.36,
          c.green,
        ),
      ];
}

function sandLid(family: ExpressKey, x: number, z: number) {
  return g3Part(
    'sand-lid',
    family === 's51' || family.startsWith('s10')
      ? uprightRevolve(
          x,
          0,
          [
            [z - 0.045, 0.307],
            [z, 0.28],
          ],
          c.green,
        )
      : [box(x - 0.335, -0.345, z - 0.045, 0.67, 0.69, 0.045, c.green)],
  );
}

function passengerEngine(family: 'p41' | 'p42') {
  return [
    ...cab(false),
    ...(family === 'p41' ? [casselSill()] : []),
    boiler(family),
    ...passengerFittings(family === 'p41'),
    ...door(0),
  ];
}

function casselSill() {
  const z = expressGeometry.p41.runningBoardZ;
  return g3Part(
    'cab-sill',
    sides.map((s) =>
      box(-1.03, s * 1.33 - 0.02, z, 0.71, 0.04, 1.61 - z, c.green),
    ),
  );
}
function oldenburgEngine() {
  return [
    ...cab(true),
    casselSill(),
    boiler('p41o'),
    ...door(-1),
    { ...s3Pump(), origin: point(-1, 0, -0.33) },
    ...sides.map(passengerPipes),
  ];
}
