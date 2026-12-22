import { BAY243 as B, bay243Step } from '../shared/bay243';
import { point, placeAssembly, transform } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { wagonRunningGear } from './goods-wagon-running-gear';
import { endFittings } from './goods-wagon-frame';
import { bay243Body, part, green, iron, sides } from './bay243-body';
import { bay243Roof } from './bay243-roof';
import type { WagonPlate } from './goods-wagon-plates';
const beam = B.length / 2 - 0.65;
const tail = (d: number, s: number) => point(d * 3.67, s * 1.18, 3.484);
export function bay243Anchors() {
  return Object.fromEntries(
    sides.flatMap((d) => [
      ['coupling:' + d, point((d * B.length) / 2, 0, 1.04)],
      ['couplingTrigger:' + d, point((d * B.length) / 2, 0, 1.04)],
      ['shunter:' + d, bay243Step(d)],
      ...sides.map((s) => ['shunter:' + d + ':' + s, bay243Step(d, s)]),
      ['door:' + d, point(0, d * 1.36, B.floor)],
      ['axle:' + d, point((d * B.axleBase) / 2, 0, 0.5)],
      ...sides.flatMap((s) => [
        ['buffer:' + d + ':' + s, point((d * B.length) / 2, s * 0.875, 1.04)],
        ['wheel:' + d + ':' + s, point((d * B.axleBase) / 2, s * 0.7175, 0)],
        ['tail:' + d + ':' + s, tail(d, s)],
      ]),
    ]),
  );
}
function chassis() {
  return [
    part('frame', [
      floorPanel(),
      ...sides.flatMap((s) => [
        box(-beam, s * 1.14 - 0.064, 0.94, beam * 2, 0.128, 0.25, iron),
        box(-beam, s * 1.14 - 0.103, 1.15, beam * 2, 0.206, 0.04, iron),
        box(
          -3.6,
          s * 1.328 - 0.035,
          1.16,
          7.2,
          0.07,
          0.102,
          green,
          'coachPaint',
        ),
        tube(point(s * 3.49, 0, 1.02), point(0, 0, 1.02), 0.044, iron),
      ]),
      box(-1.65, -0.69, 0.695, 0.94, 1.38, 0.48, iron),
    ]),
    ...sides.map((d) =>
      part('beam:' + d, endFittings(d, false, false), point(d * beam)),
    ),
  ];
}
function access(s: number) {
  const y = s * 1.44;
  return part('access:' + s, [
    footboard(y),
    ...[-3.48, -1.81, -0.54, 0.54, 1.81, 3.48].flatMap((x) => [
      tube(point(x, s * 1.17, 1.1), point(x, s * 1.35, 0.61), 0.023, iron),
      box(x - 0.024, y - 0.143, 0.598, 0.048, 0.286, 0.03, iron),
    ]),
    ...(s > 0 ? [-2.99, 0] : [0]).map((x) =>
      box(
        x - (x === 0 ? 0.76 : 0.43),
        y - 0.102,
        0.945,
        x === 0 ? 1.52 : 0.86,
        0.204,
        0.05,
        0x675e48,
        'platformWeatheredWood',
      ),
    ),
    ...grips(s, y),
  ]);
}
function handrails(d: number) {
  const x = d * 3.755;
  return part(
    'handles:' + d,
    sides.flatMap((s) => [
      tube(point(x, s * 1.24, 1.33), point(x, s * 1.24, 2.93), 0.019, iron),
      ...[1.33, 2.93].map((z) =>
        tube(point(x, s * 1.24, z), point(d * 3.6, s * 1.24, z), 0.019, iron),
      ),
      tube(point(d * 3.67, s * 1.18, 3.22), tail(d, s), 0.024, iron),
      box(d * 3.67 - 0.045, s * 1.18 - 0.045, 3.454, 0.09, 0.09, 0.058, iron),
      tube(
        point(d * 3.5, s * 1.11, 3.39),
        point(d * 3.51, s * 1.11, 3.793),
        0.018,
        iron,
      ),
      tube(
        point(d * 3.51, s * 1.11, 3.793),
        point(d * 3.29, s * 1.11, 3.46),
        0.018,
        iron,
      ),
      ...[1.42, 1.87, 2.32, 2.77, 3.22].map((z) =>
        box(x - 0.16, s * 0.94 - 0.17, z, 0.32, 0.34, 0.036, iron),
      ),
    ]),
  );
}
export function placedBay243(angle = 0, phase = 0) {
  const parts = [
    { id: 'bay243', origin: point(), shapes: [], anchors: bay243Anchors() },
    ...chassis(),
    ...sides.map(access),
    ...sides.map(handrails),
    ...wagonRunningGear(B.axleBase, true, phase).map((p) =>
      part(p.id.slice(4), p.shapes, p.origin),
    ),
    ...bay243Body(),
    ...bay243Roof(),
  ];
  return placeAssembly({ id: 'bay243', parts }, {}).map((p) => ({
    ...p,
    position: transform(p.position, point(), angle),
    angle: p.angle + angle,
  }));
}
export function bay243Plates(number: string): WagonPlate[] {
  const board = { y: 1.358, z: 1.78, height: 0, mark: null, ink: 0xf0dda0 };
  return [
    { ...board, x: -2.04, height: 0.395, mark: 'bayern' },
    {
      ...board,
      x: -1.106,
      caption: { district: '', lines: ['K.Bay.Sts.B.', number], size: 0.114 },
    },
    {
      ...board,
      x: 1.11,
      caption: { district: '', lines: ['Pg', 'Bl. 243'], size: 0.101 },
    },
  ];
}

function grips(s: number, y: number) {
  return (s > 0 ? [-3.39, -2.59, -0.7, 0.7] : [-0.7, 0.7]).flatMap((x) => [
    tube(point(x, y, 1.49), point(x, y, 2.34), 0.016, iron),
    ...[1.49, 2.34].map((z) =>
      tube(point(x, y, z), point(x, s * 1.32, z), 0.016, iron),
    ),
  ]);
}

function footboard(y: number) {
  return box(
    -3.92,
    y - 0.135,
    0.626,
    7.84,
    0.27,
    0.054,
    0x665c4a,
    'platformWeatheredWood',
  );
}

function floorPanel() {
  return box(
    -3.535,
    -1.28,
    1.184,
    7.07,
    2.56,
    0.076,
    0x695a41,
    'wagonInteriorWood',
  );
}
