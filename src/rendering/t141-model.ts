import { point as p, type Part } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { T11, t11Part } from './t11-spec';
import { cityOffsets, citySand, t141CoalPoint } from '../shared/t11-geometry';
import { boiler, cab, fittings, pipes } from './t14-model';
import { shiftDrive } from './t14-frame';
import { cabSide, front, rear } from './t14-cab';
import { t11CabDoor } from './t11-cab-door';
import { t11WaterNeck } from './t11-water-lid';
import { t11Lamps, t141Lamp } from './t11-lamps';
import { panelContour } from './prussian-panel';
import { lining } from './prussian-tank-lining';
import { extrude } from './t11-tank-body';
import { tiltT11Part } from './t11-hinge';
import { t11Opening } from './t11-motion';

const { black, green, greenLight } = T11;
const sides = [-1, 1];
const d = cityOffsets.t141;
const end = rear + 0.075;
const back = 2 * t141CoalPoint.x - end;
const top = t141CoalPoint.z - 0.04;
function move(q: Part, x: number, z = 0) {
  return { ...q, origin: p(q.origin.x + x, q.origin.y, q.origin.z + z) };
}
export function t141Body() {
  return [
    ...cab(true).map(shiftDrive),
    ...boiler(true).map(shiftDrive),
    ...fittings()
      .filter((q) => q.id === 't11:valves' || q.id === 't11:pump')
      .map(shiftDrive),
    frontEquipment(),
    ...t11Lamps().map((q) =>
      q.id.startsWith('t11:lamp:1:')
        ? move(q, d.extension + t141Lamp.x, t141Lamp.lift)
        : move(q, -d.extension),
    ),
    bunker(),
    ...[citySand.t141.x, 2.1].flatMap((x, i) => [
      dome(x + 0.91, i),
      sand(x, i),
    ]),
    ...sides.flatMap((s) => [
      cabSide(s, true),
      move(t11CabDoor(s), -d.cab),
      shiftDrive(pipes(s, true)),
      tank(s),
      move(t11WaterNeck(s), 0, d.water),
    ]),
  ];
}
function tank(s: number) {
  const a = front + 0.075,
    b = 2.92,
    y = s * 0.99 - 0.31;
  const h = T11.tankTopZ + d.water;
  const contour = (r: number) =>
    [
      [a + r, 1.8 + r],
      [0.68 - r, 1.8 + r],
      [0.73 - r, 1.92 + r],
      [0.84 - r, 1.98 + r],
      [1.57 + r, 1.98 + r],
      [1.68 + r, 1.92 + r],
      [1.73 + r, 1.8 + r],
      [b - r, 1.8 + r],
      [b - r, h - r],
      [a + r, h - r],
    ] as [number, number][];
  return t11Part('water-tank:' + s, [
    ...tankBase(s, y, a, b, h),
    ...panelContour(contour(0.087), s * 1.306),
    box(a, y - 0.012, h, b - a, 0.644, 0.04, green),

    ...[-2.16, -0.98, 0.38, 1.77, 2.87].map((x) =>
      box(x, s * 1.302 - 0.008, 2.02, 0.017, 0.016, h - 2.02, greenLight),
    ),
    tube(p(a, s * 1.345, 1.51), p(3.12, s * 1.345, 1.51), 0.023, T11.red),
  ]);
}
function tankBase(s: number, y: number, a: number, b: number, h: number) {
  return [
    box(a, y, 1.98, b - a, 0.62, h - 1.98, green),
    ...extrude(
      [
        [a, 1.8],
        [0.68, 1.8],
        [0.73, 1.92],
        [0.84, 1.98],
        [a, 1.98],
      ],
      y,
      0.62,
      green,
    ),
    ...extrude(
      [
        [1.57, 1.98],
        [1.68, 1.92],
        [1.73, 1.8],
        [b, 1.8],
        [b, 1.98],
      ],
      y,
      0.62,
      green,
    ),
    ...tankSupports(s, a, b),
  ];
}
function tankSupports(s: number, a: number, b: number) {
  return [
    ...[
      [a, 0.68],
      [1.73, b],
    ].map(([u, v]) =>
      tube(p(u, s * 1.22, 1.8), p(v, s * 1.22, 1.8), 0.081, green),
    ),
    ...[-1.95, -0.67, 0.42, 1.97, 2.77].map((x) =>
      box(x, s * 1.04 - 0.12, 1.62, 0.07, 0.24, 0.18, black),
    ),
  ];
}
function frontEquipment() {
  const at = (x: number, z: number) => p(x, 0.95, z);
  return t11Part('smokebox-fittings', [
    ...[4.93, 5.23].flatMap((x) => [
      tube(at(x, 1.62), at(x, 2.43), 0.096, black),
      ...[1.75, 2.08, 2.37].map((z) =>
        tube(at(x, z), at(x, z + 0.045), 0.122, greenLight),
      ),
      tube(at(x, 2.42), at(x, 2.64), 0.026, black),
    ]),
    tube(at(4.65, 2.64), at(5.68, 2.64), 0.026, black),
    tube(at(5.68, 2.64), at(5.8, 2.51), 0.026, black),
    tube(at(5.8, 2.51), at(5.8, 2.22), 0.026, black),
    tube(at(5.8, 2.22), at(5.695, 2.12), 0.026, black),
    ...sides.flatMap((s) => [
      tube(p(4.49, s * 0.815, 3.13), p(5.06, s * 0.815, 3.13), 0.128, black),
      tube(
        p(3.43, s * 0.83, 2.99),
        p(3.43, s * 0.895, 2.99),
        0.124,
        greenLight,
      ),
      tube(p(3.43, s * 0.895, 2.99), p(3.43, s * 0.918, 2.99), 0.09, black),
    ]),
  ]);
}
function dome(x: number, i: number) {
  const at = (z: number) => p(x, 0, z);
  return t11Part('steam-dome:' + i, [
    tube(at(3.46), at(3.66), 0.46, green),
    tube(at(3.65), at(3.99), 0.41, green),
    ...[0.4, 0.36, 0.29, 0.19].map((r, j) =>
      tube(at(3.99 + j * 0.035), at(4.025 + j * 0.035), r, green),
    ),
    tube(at(4.11), at(4.15), 0.035, black),
  ]);
}
function sand(x: number, i: number) {
  return t11Part('sand-box:' + i, [
    box(x - 0.35, -0.35, 3.44, 0.7, 0.7, 0.585, green),
    box(x - 0.37, -0.365, 3.99, 0.74, 0.73, 0.035, greenLight),
    box(x - 0.36, -0.36, 3.75, 0.72, 0.72, 0.035, greenLight),
    ...sides.flatMap((s) =>
      sides.flatMap((a) => {
        const bend = p(x + a * 0.31, s * 0.77, 3.31);
        return [
          tube(p(x + a * 0.21, s * 0.34, 3.78), bend, 0.023, greenLight),
          tube(bend, p(x + a * 0.62, s * 0.94, 2.8), 0.023, greenLight),
        ];
      }),
    ),
  ]);
}
function bunker() {
  const x = -6.59;
  return t11Part('coal-bunker', [
    box(x, -1.29, 1.56, end - x, 2.58, 1.27, green),
    box(x - 0.05, -1.31, 2.83, end - x + 0.05, 2.62, 0.06, black),
    box(x, -0.565, 2.89, end - x, 1.13, 0.29, green),
    box(back, -0.56, top - 0.055, end - back, 1.12, 0.055, 0x30352b, 'coal'),
    ...extrude(
      [
        [x, 3.18],
        [x + 0.05, 3.18],
        [back + 0.05, top],
        [back, top],
      ],
      -0.59,
      1.18,
      green,
    ),
    ...bunkerSides(x),
  ]);
}
export function t141Lid(opening: number) {
  return tiltT11Part(
    t11Part(
      'hatch:coal',
      [box(back - end, -0.59, 0, end - back, 1.18, 0.04, black)],
      p(end + d.extension, 0, top),
    ),
    'y',
    t11Opening(opening) * 1.35,
  );
}

function bunkerSides(x: number) {
  return [
    ...sides.flatMap((s) => [
      ...lining(x + 0.08, end - 0.08, s * 1.296, 1.65, 2.73),
      ...extrude(
        [
          [x, 3.18],
          [end, 3.18],
          [end, top],
          [back, top],
        ],
        s * 0.565 - 0.025,
        0.05,
        green,
      ),
      box(back, s * 0.565 - 0.04, top - 0.045, end - back, 0.08, 0.045, black),
      ...[1.9, 2.23, 2.56].map((z, i) =>
        box(x + 0.68 - i * 0.18, s * 1.32 - 0.055, z, 0.25, 0.11, 0.034, black),
      ),
    ]),
  ];
}
