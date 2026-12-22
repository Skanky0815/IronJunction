import { servicePose } from './dxi-model';
import { CAB_GLASS_ALPHA } from './p8-cab-front';
import { roof, cabEnds, sideArch } from './itv-cab';
import { ITV } from '../shared/itv-geometry';
import { locoIdentity } from './loco-plates';
import { itvLids, serviceAnchors, type ItvService } from './itv-service';
import { lining } from './itv-lining';
import {
  point as p,
  transform,
  type Part,
  type Vec3,
} from './modular/assembly';
import {
  driveAnchors,
  bogie,
  half,
  piece,
  sides,
  pivotOffset,
} from './itv-gear';
import { box, tube } from './platform-primitives';
import { bunker, underframe, bogieEnd, lampX, platformZ } from './itv-ends';
import { LOCO_PAINT as c } from './loco-paint';
import { createLegends, wallSpec } from './lettering/lettering';
import type { Container } from './scene';
import { COUPLING_PIN_Z, COUPLING_PIVOT_INSET } from './screw-coupling-model';

const { green, black } = c,
  brass = 0xcbac70,
  paint = 'locomotivePaint';
const ring = (x: number, z: number, h: number, r: number, color = green) =>
  tube(p(x, 0, z), p(x, 0, z + h), r, color, paint);
function dome(x: number) {
  return piece(x > 1 ? 'steam-dome' : 'sand', [
    ring(x, 3.01, 0.18, 0.435),
    ring(x, 3.17, 0.57, 0.38),
    ...Array.from({ length: 6 }, (_, i) =>
      ring(x, 3.74 + i * 0.032, 0.033, 0.38 * Math.sqrt(1 - (i / 6) ** 2)),
    ),
    ...(x > 1
      ? [ring(x, 3.93, 0.026, 0.13), ring(x, 3.95, 0.04, 0.036, brass)]
      : []),
  ]);
}
function fittings() {
  return piece('stack', [
    ring(3.34, 2.93, 0.2, 0.29, black),
    ring(3.34, 3.12, 0.1, 0.238, black),
    ring(3.34, 3.22, 0.8, 0.194, black),
    ring(3.34, 3.94, 0.11, 0.219, black),
    ring(3.34, 4.045, 0.055, 0.263, black),
    ring(3.34, 4.1, 0.05, 0.197, black),
    ring(3.34, 4.15, 0.002, 0.164, 0x030304),
    ring(3.84, 2.96, 0.23, 0.089, black),
    ring(3.84, 3.19, 0.05, 0.19, brass),
    ring(3.84, 3.24, 0.16, 0.157, brass),
    ring(3.84, 3.4, 0.074, 0.119, brass),
    ring(3.84, 3.474, 0.046, 0.063, black),
    tube(p(3.82, 0, 3.49), p(4.01, 0, 3.49), 0.018, black),
    tube(p(4.01, 0, 3.49), p(4.08, 0, 3.15), 0.018, black),
  ]);
}
const barrel = (a: number, b: number, r: number, color: number) =>
  tube(p(a, 0, 2.48), p(b, 0, 2.48), r, color, paint);
function smokeDoor(): Part {
  return {
    ...piece('smokebox-door', [
      barrel(4.27, 4.36, 0.576, black),
      barrel(4.36, 4.409, 0.49, black),
      barrel(4.409, 4.51, 0.074, brass),
      ...sides.map((s) =>
        tube(
          p(4.27, 0.605, 2.48 + s * 0.21),
          p(4.42, 0.19, 2.48 + s * 0.21),
          0.026,
          black,
        ),
      ),
      ...Array.from({ length: 10 }, (_, i) => {
        const a = (i * Math.PI) / 5,
          y = 0.546 * Math.cos(a),
          z = 2.48 + 0.546 * Math.sin(a);
        return tube(p(4.33, y, z), p(4.413, y, z), 0.026, 0x51483e);
      }),
    ]),
    anchors: { hinge: ITV.doorHinge },
  };
}
function boiler() {
  return piece('boiler', [
    barrel(-1.88, 2.77, 0.678, green),
    barrel(2.77, 4.24, 0.65, black),
    ...[-1.16, 0.43, 1.79, 2.73].map((x) => barrel(x, x + 0.052, 0.69, black)),
    barrel(4.2, 4.27, 0.677, black),
    box(2.87, -0.46, 1.71, 1.24, 0.92, 0.53, black),
    box(-1.91, -0.63, 1.71, 1.24, 1.26, 0.78, green, paint),
    ring(-1.34, 3.06, 0.69, 0.174, black),
  ]);
}
function tank(s: number) {
  const y = s * 1.36,
    at = (x: number, z: number) => p(x, s * 1.043, z);
  return piece('tank:' + s, [
    box(-1.86, s * 1.02 - 0.34, 1.72, 6.09, 0.68, 0.91, green, paint),
    box(-1.88, s * 1.02 - 0.36, 2.62, 6.13, 0.72, 0.035, green, paint),
    ...lining(s, -1.86, 6.09, 1.72, 0.9, 1.37),
    box(2.62, y - 0.026, 2.04, 0.56, 0.052, 0.275, brass),
    box(2.635, y - 0.031, 2.055, 0.53, 0.062, 0.245, black),
    tube(at(1.39, 2.65), at(1.39, 2.72), 0.235, black),
    tube(p(-1.86, s * 0.64, 2.83), p(4.19, s * 0.64, 2.83), 0.019, black),
    ...[-1.63, -0.35, 1.08, 2.43, 4.11].map((x) =>
      tube(p(x, s * 0.48, 2.83), p(x, s * 0.64, 2.83), 0.027, black),
    ),
    tube(p(1.71, s * 0.36, 3.21), p(3.81, s * 0.36, 3.21), 0.014, iron),
  ]);
}
const iron = 0x5a5449;
function cabWindows(s: number) {
  const y = s * 1.36,
    rear = -2.825,
    front = -1.955;
  const post = (x: number, w: number) =>
    box(x, y - 0.045, 2.86, w, 0.09, 0.87, green, paint);
  return [
    post(-4.04, 0.125),
    ...lining(s, -3.982, 1.049, 2.86, 0.953, 1.415),
    post(-3, rear + 3),
    post(front, -1.86 - front),
    box(-4.04, y - 0.045, 3.73, 2.18, 0.09, 0.123, green, paint),
    box(rear, y - 0.045, 3.66, front - rear, 0.09, 0.07, green, paint),
    ...windowInsert(y, rear, front),
    ...sideArch(s, rear, front),
    ...lining(s, -2.933, 1.073, 2.86, 0.953, 1.415),
  ];
}
function windowInsert(y: number, rear: number, front: number) {
  const middle = (rear + front) / 2;
  return [
    {
      ...box(middle, y - 0.017, 2.86, front - middle, 0.034, 0.8, 0x829c9e),
      alpha: CAB_GLASS_ALPHA,
    },
    box(middle - 0.023, y - 0.05, 2.86, 0.046, 0.1, 0.81, c.greenLight, paint),
    box(
      rear - 0.03,
      y - 0.063,
      2.824,
      front - rear + 0.06,
      0.126,
      0.045,
      black,
    ),
  ];
}
function cabSide(s: number) {
  const y = s * 1.36;
  return piece('cab:' + s, [
    box(-3.11, y - 0.045, 1.72, 1.25, 0.09, 1.14, green, paint),
    box(-4.04, y - 0.045, 1.72, 0.17, 0.09, 1.14, black, paint),
    ...cabWindows(s),
    box(-3.87, y - 0.033, 1.72, 0.76, 0.066, 1.14, green, paint),
    ...lining(s, -3.87, 0.76, 1.72, 1.14, 1.403),
    ...lining(s, -3.11, 1.25, 1.72, 1.14, 1.415),
    ...[-3.86, -3.125].map((x) =>
      tube(p(x, s * 1.429, 1.41), p(x, s * 1.429, 2.87), 0.02, brass),
    ),
    ...cabTrim(s),
    ...ladder(s),
  ]);
}
function ladder(s: number) {
  const step = ITV.step;
  const tread = (z: number, outer: number) =>
    box(
      step.x - 0.335,
      s > 0 ? 1.31 : -outer,
      z - 0.051,
      0.67,
      outer - 1.31,
      0.051,
      black,
    );
  return [
    ...sides.map((k) => {
      const x = step.x + k * 0.302;
      return tube(p(x, s * 1.53, 0.45), p(x, s * 1.37, 1.74), 0.026, black);
    }),
    tread(step.z - 0.43, 1.64),
    tread(step.z, 1.615),
    tread(step.z + 0.43, 1.475),
  ];
}
function cabTrim(s: number) {
  const y = s * 1.36;
  return [
    box(-3.9, y - 0.036, 1.718, 0.822, 0.072, 0.052, black),
    ...[2.58, 2.32, 2.06].map((z, i) =>
      box(
        -2.52 - (i ? 0.17 : 0.36),
        y - 0.065,
        z - 0.08,
        i ? 0.34 : 0.72,
        0.13,
        0.16,
        black,
      ),
    ),
  ];
}
function cab() {
  return piece('cab', [
    box(-4.06, -1.33, 1.712, 2.22, 2.66, 0.085, 0x593e28, 'cabWood'),
    ...cabEnds(),
    box(-2.35, -0.583, 1.795, 0.43, 1.166, 1.04, black),
    ...sides.map((s) =>
      tube(p(-2.39, s * 0.27, 2.81), p(-2.39, s * 0.27, 3.17), 0.043, brass),
    ),
  ]);
}
export type ItvBend = number | { front: number; rear: number };
const turn = (s: number, b: ItvBend) =>
  typeof b === 'number' ? s * b : s > 0 ? b.front : b.rear;
export function itvAnchors(bend: ItvBend = 0, phase = 0) {
  const a: Record<string, Vec3> = {
    ...serviceAnchors(),
    'crew:driver-rest': p(-2.61, 1.34, 2.88),
    'crew:driver': p(-3.02, 0.71, 1.797),
    'crew:fireman': p(-3.02, -0.71, 1.797),
  };
  for (const s of sides) {
    Object.assign(a, driveAnchors(s, phase, s * turn(s, bend)));
    a['pivot:' + s] = p(s * pivotOffset, 0, 1.31);
    const end = (x: number, y: number, z: number) =>
      transform(
        p(s * (x - pivotOffset), y, z),
        p(s * pivotOffset),
        turn(s, bend),
      );
    a['couplingTrigger:' + s] = end(half, 0, COUPLING_PIN_Z);
    a['coupling:' + s] = end(half - COUPLING_PIVOT_INSET, 0, COUPLING_PIN_Z);
    for (const k of sides) {
      a['buffer:' + s + ':' + k] = end(half, k * 0.875, 1.04);
      const key = s + ':' + k,
        z = platformZ + 0.37;
      a['light:' + key] = end(lampX + 0.105, k * 0.95, z);
      a['tail:' + key] = a['lamp:' + key] = end(lampX, k * 0.95, z);
    }
  }
  return a;
}
function joint(bend: ItvBend) {
  const at = (s: number, z: number) =>
    transform(p(-s * 2.37, 0, z), p(s * pivotOffset), turn(s, bend));
  return piece('link', [
    tube(at(-1, 0.58), at(1, 0.58), 0.066, iron),
    tube(at(-1, 0.91), at(1, 0.91), 0.126, black),
    ...sides.map((s) => tube(at(s, 0.47), at(s, 1.12), 0.12, c.darkRed)),
  ]);
}
function completeBogie(s: number, phase: number, bend: number) {
  const parts = bogie(s, phase, bend);
  return [...parts, ...bogieEnd(s, parts[0].id)];
}
export function placedItv(
  angle = 0,
  phase = 0,
  view = 'model',
  bend: ItvBend = 0,
  service: ItvService = {},
) {
  const root: Part = {
    id: 'itv',
    origin: p(),
    yaw: angle,
    shapes: [],
    anchors: itvAnchors(bend, phase),
  };
  const parts = [
    root,
    underframe(),
    ...sides.flatMap((s) => completeBogie(s, phase, s * turn(s, bend))),
    joint(bend),
  ];
  if (view !== 'chassis') parts.push(...superstructure(), ...itvLids(service));
  if (view !== 'chassis' && view !== 'cab') parts.push(roof());
  return servicePose(
    parts,
    { entry: 0, water: 0, coal: 0, sand: 0, cleaning: 0, door: 0, ...service },
    'itv',
  );
}
function superstructure() {
  return [
    boiler(),
    smokeDoor(),
    fittings(),
    dome(0.13),
    dome(1.71),
    ...sides.map(tank),
    cab(),
    ...sides.map(cabSide),
    bunker(),
  ];
}
export function itvLabels(number = ITV.serial) {
  const { serial } = locoIdentity(number);
  return [
    [
      serial,
      2.9,
      1.394,
      2.178,
      0.174 * Math.min(1, 4 / serial.length),
      serial.length,
    ],
    ['Sächs.Sts.E.B.', -2.52, 1.429, 2.58, 0.083, 0],
    ['I TV', -2.52, 1.429, 2.32, 0.093, 0],
    ['Hartmann', -2.52, 1.429, 2.06, 0.057, 0],
  ] as const;
}
export function itvSigns(
  obj: Container,
  angle: number,
  side: boolean,
  number?: string,
) {
  const labels = createLegends(obj, side);
  for (const s of sides)
    for (const [text, x, y, z, h, slots] of itvLabels(number))
      labels.add(
        { text, fill: brass, anchor: [0.5, 0.5], slots: slots || undefined },
        wallSpec(p(x, s * y, z), angle, s, h / 32),
      );
  labels.mount();
}
