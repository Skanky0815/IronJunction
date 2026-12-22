import { bay339Cab } from './bay339-cab';
import {
  BAY339_STEP,
  BAY339_EXTENSION,
  BAY339_LENGTH,
  BAY339_AXLE_BASE,
} from '../shared/bay339';
import { point, transform, placeAssembly, type Part } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { endFittings } from './goods-wagon-frame';
import { wagonRunningGear } from './goods-wagon-running-gear';
import { wagonStepAnchor } from './goods-wagon-steps';
import { hrmzRing, hrmzChain } from './hrmz-bolster';
import type { WagonPlate } from './goods-wagon-plates';

const end = BAY339_LENGTH / 2 - 0.65,
  iron = 0x303731,
  edge = 0x555c50;
const sides = [-1, 1],
  pockets = [-3.18, -1.23, 1.23, 3.18];
const part = (id: string, shapes: Part['shapes'], origin = point()): Part => ({
  id: 'bay339:' + id,
  parent: 'bay339',
  origin,
  shapes,
});
const beamEnd = (d: number, cab: boolean) =>
  d * end + (cab && d > 0 ? BAY339_EXTENSION : 0);
export function bay339Anchors(
  cab = false,
): Record<string, ReturnType<typeof point>> {
  return Object.fromEntries([
    ['load:pivot', point(0, 0, 1.56)],
    ...sides.flatMap((d) => [
      ['coupling:' + d, point(beamEnd(d, cab) + d * 0.45, 0, 1.04)],
      ['couplingTrigger:' + d, point(beamEnd(d, cab) + d * 0.65, 0, 1.04)],
      [
        'shunter:' + d,
        cab && d > 0
          ? point(BAY339_STEP.x, BAY339_STEP.y, BAY339_STEP.z)
          : wagonStepAnchor(d, d * end),
      ],
      ['tail:round:' + d, point(beamEnd(d, cab) + d * 0.53, -d * 0.875, 1.1)],
      ...sides.flatMap((s) => [
        [
          'buffer:' + d + ':' + s,
          point(beamEnd(d, cab) + d * 0.65, s * 0.875, 1.04),
        ],
        [
          'tail:' + d + ':' + s,
          point(beamEnd(d, cab) - d * 0.05, s * 1.21, 1.49),
        ],
      ]),
    ]),
  ]);
}
export function placedBay339(
  stowed = false,
  bolster = 0,
  angle = 0,
  cab = false,
) {
  const parts = bay339Parts(stowed, cab);
  return placeAssembly({ id: 'bay339', parts }, { bolster }).map((p) => ({
    ...p,
    position: transform(p.position, point(), angle),
    angle: p.angle + angle,
  }));
}
function frame(cab: boolean) {
  return [
    ...sides.flatMap((d) => [
      box(-end, d * 1.16 - 0.024, 0.96, 2 * end, 0.048, 0.265, iron),
      ...[0.96, 1.199].map((z) =>
        box(-end, d * 1.205 - 0.074, z, 2 * end, 0.148, 0.026, edge),
      ),
      box(
        -3.75,
        d * 1.275 - 0.025,
        1.225,
        cab ? 8.01 : 7.5,
        0.05,
        0.085,
        0x354f3e,
      ),
      tube(point(d * end, 0, 1.05), point(d * 0.85, 0, 1.05), 0.032, iron),
      ...fittings(d, cab),
      box(-2.87, d * 1.29 - 0.014, 0.93, 1.48, 0.028, 0.275, 0x263429),
      box(1.48, d * 1.29 - 0.014, 0.93, 1.33, 0.028, 0.275, 0x263429),
    ]),
    ...[-3.67, -2, 0, 2, 3.67].map((x) =>
      box(x - 0.06, -1.155, 1, 0.12, 2.31, 0.22, iron),
    ),
  ];
}
function deck(cab: boolean) {
  const length = cab ? 7.35 : 7.5;
  return [
    box(-3.75, -1.25, 1.225, length, 2.5, 0.045, iron),
    ...Array.from({ length: 34 }, (_, i) =>
      box(
        -3.75 + (i * length) / 34,
        -1.25,
        1.27,
        length / 34 - 0.003,
        2.5,
        0.04,
        [0x948468, 0x897e68, 0x8e836f, 0x92836a][i % 4],
        'platformWeatheredWood',
      ),
    ),
  ];
}
function profile(stowed: boolean) {
  return [
    box(-0.06, -1.3, 1.274, 0.12, 2.6, 0.04, edge),
    ...sides.flatMap((s) => {
      const y = s * 1.264;
      return [
        box(-0.086, y - 0.078, 1.038, 0.172, 0.156, 0.28, iron),
        box(-0.1, y - 0.09, 1.28, 0.2, 0.18, 0.041, edge),
        box(-0.051, y - 0.051, 1.319, 0.102, 0.102, 0.004, 0x181b17),
        ...(stowed
          ? []
          : [
              box(
                -0.049,
                y - 0.049,
                1.312,
                0.098,
                0.098,
                1.295,
                0x987451,
                'timber',
              ),
              ...[1.36, 2.526].map((z) =>
                box(-0.055, y - 0.055, z, 0.11, 0.11, 0.048, iron),
              ),
            ]),
      ];
    }),
  ];
}
function beam() {
  return [
    tube(point(0, 0, 1.31), point(0, 0, 1.55), 0.092, iron),
    box(-0.21, -1.27, 1.352, 0.42, 2.54, 0.056, iron),
    ...sides.flatMap((s) => [
      box(s * 0.145 - 0.022, -1.25, 1.405, 0.044, 2.5, 0.114, edge),
      ...Array.from({ length: 14 }, (_, i) =>
        box(
          s * 0.145 - 0.018,
          -1.04 + i * 0.156,
          1.556,
          0.036,
          0.036,
          0.044,
          edge,
        ),
      ),
      ...upright(s),
    ]),
    box(-0.21, -1.27, 1.516, 0.42, 2.54, 0.044, iron),
    ...hrmzChain(),
  ];
}
function upright(s: number) {
  const y = s * 1.15;
  return [
    ...sides.flatMap((d) => [
      box(d * 0.126 - 0.036, y - 0.05, 1.39, 0.072, 0.1, 1.677, iron),
      tube(
        point(d * 0.126, y, 1.69),
        point(d * 0.126, s * 0.876, 1.54),
        0.026,
        edge,
      ),
    ]),
    ...[1.48, 2.01, 2.93].map((z) =>
      box(-0.172, y - 0.06, z, 0.344, 0.12, 0.068, edge),
    ),
    tube(point(-0.17, y, 3.037), point(0.17, y, 3.037), 0.036, edge),
  ];
}
export function bay339Plates(number: string, cab = false): WagonPlate[] {
  const board = { y: 1.307, z: 1.198, height: 0, mark: null, ink: 0xf0da98 };
  return [
    { ...board, x: -2.61, height: 0.19, z: 1.07, mark: 'bayern' },
    {
      ...board,
      x: -1.98,
      caption: { district: '', lines: ['K.Bay.Sts.B.', number], size: 0.088 },
    },
    {
      ...board,
      x: 2.13,
      caption: {
        district: '',
        lines: [
          'Hrz   10 000 kg',
          cab ? 'Eigengew. 7 450 kg' : 'Eigengew. 6 400 kg',
        ],
        size: 0.081,
      },
    },
  ];
}

function fittings(d: number, cab: boolean) {
  return sides.flatMap((s) => [
    tube(point(d * 0.85, 0, 1.05), point(0, s * 0.39, 1.05), 0.024, iron),
    box(
      beamEnd(d, cab) - d * 0.05 - 0.036,
      s * 1.21 - 0.036,
      1.31,
      0.072,
      0.072,
      0.18,
      iron,
    ),
    box(
      beamEnd(d, cab) - d * 0.05 - 0.066,
      s * 1.21 - 0.055,
      1.47,
      0.132,
      0.11,
      0.02,
      edge,
    ),
  ]);
}

export function bay339Numbers(number?: string, cab = false) {
  if (!number) return [cab ? 'Re 72 061' : 'Re 72 018', 'Re 72 041'];
  const [a, b] = number.split(' / ');
  return b ? [a, b] : [a + 'a', a + 'b'];
}
export function bay339PairPlates(number: string, cab: boolean) {
  return bay339Numbers(number).flatMap((n, i) =>
    bay339Plates(n, cab && i === 0).map((p) => ({
      ...p,
      x:
        (cab && i === 0 ? -p.x : p.x) +
        (i - 0.5) * BAY339_LENGTH +
        (cab ? BAY339_EXTENSION / 2 : 0),
    })),
  );
}

function bay339Parts(stowed: boolean, cab: boolean): Part[] {
  return [
    { id: 'bay339', origin: point(), shapes: [], anchors: bay339Anchors(cab) },
    part('frame', frame(cab)),
    ...(cab ? bay339Cab() : []),
    part('deck', deck(cab)),
    ...sides.map((d) =>
      part(
        'end:' + d,
        endFittings(d, false, !(cab && d > 0), 'none'),
        point(beamEnd(d, cab)),
      ),
    ),
    ...wagonRunningGear(BAY339_AXLE_BASE, cab).map((p) =>
      part(p.id.slice(4), p.shapes, p.origin),
    ),
    ...pockets.map((x, i) => part('profile:' + i, profile(stowed), point(x))),
    part('turntable-ring', hrmzRing()),
    {
      ...part('bolster', beam()),
      drive: 'bolster',
      anchors: { pivot: point(0, 0, 1.56) },
    },
  ];
}
