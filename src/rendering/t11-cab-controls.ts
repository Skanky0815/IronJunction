import {
  t11Profile as profile,
  cylinderBar,
  type CabReadings,
} from '../shared/cab-profile';
import { handle } from './cab-levers';
import { point as p, type Vec3 } from './modular/assembly';
import { tube, box } from './platform-primitives';
import {
  axle,
  ebony,
  nickel,
  red,
  pipe,
  ring,
  type Shapes,
} from './cab-hardware';
import { dial, dialText, needle, needleAngle, type Scale } from './cab-gauges';
import { createLettering } from './lettering/lettering';
import type { CabPivot } from './cab-model';
import {
  wheel,
  regulator,
  drains,
  trainValve,
  locoValve,
  brakePath,
  regulatorPath,
  drainPath,
  wheelAngle,
  regulatorAngle,
  drainAngle,
  valveAngle,
} from './t11-cab-layout';

export const brass = 0xd6ac60,
  copper = 0xac6842,
  blue = 0x235380;
const scales: Scale[] = [
  {
    y: -0.402,
    z: 3.302,
    r: 0.126,
    max: profile.gauges.boilerBar,
    limit: profile.boilerBar,
    divisions: 8,
    label: 'KESSEL',
    unit: 'bar',
  },
  {
    y: -0.122,
    z: 3.34,
    r: 0.13,
    max: profile.gauges.speedKmh,
    limit: 80,
    divisions: 5,
    label: profile.label,
    unit: 'km/h',
  },
  {
    y: 0.126,
    z: 3.318,
    r: 0.096,
    max: 10,
    limit: 5,
    divisions: 5,
    label: 'LEITUNG',
    unit: 'bar',
  },
  {
    y: 0.38,
    z: 3.334,
    r: 0.133,
    max: profile.gauges.brakeBar,
    limit: profile.brakeBar,
    divisions: 6,
    label: 'BREMSE',
    unit: 'bar',
  },
];
const offset = -0.308;
function shift(shapes: Shapes): Shapes {
  const move = (v: Vec3) => p(v.x + offset, v.y, v.z);
  return shapes.map((s) => {
    if (s.kind === 'surface') return { ...s, points: s.points.map(move) };
    if (s.kind === 'tube') return { ...s, from: move(s.from), to: move(s.to) };
    return { ...s, from: move(s.from) };
  });
}
export function gauges() {
  return [
    box(-2.24, -0.55, 3.148, 0.5, 1.1, 0.053, ebony, 'iron'),
    ...scales.flatMap((s) => [
      ...shift(dial(s)),
      ...ring(offset - 2.025, s.y, s.z, s.r * 0.99, 0.006, brass, 40),
      ...pipe(
        [p(-2.225, s.y, s.z), p(-2.225, s.y, 3.12), p(-2.22, s.y, 2.89)],
        0.012,
        copper,
      ),
    ]),
  ];
}
export function labels() {
  const letters = createLettering();
  scales.forEach((s) => dialText(letters, s, offset));
  valveLabels(letters);
  letters.add(
    {
      text: 'K.P.E.V.',
      size: 32,
      anchor: [0.5, 0.5],
      fill: brass,
      font: 'bold',
    },
    {
      anchor: p(-2.311, 0.011, 2.77),
      along: Math.PI / 2,
      kx: 0.00091,
      kz: 0.00091,
      bias: 0,
    },
  );
  return letters;
}

export function spokes(
  x: number,
  y: number,
  z: number,
  r: number,
  color: number,
  n = 5,
) {
  const at = (i: number, d: number) =>
    p(
      x,
      y + d * Math.cos((2 * Math.PI * i) / n),
      z + d * Math.sin((2 * Math.PI * i) / n),
    );
  return [
    axle(x + 0.025, y, z, r * 0.23, 0.051, color),
    ...Array.from({ length: n }, (_, i) =>
      tube(at(i, 0), at(i, r), r * 0.062, color),
    ),
    ...ring(x, y, z, r * 1.07, r * 0.14, color),
    axle(x - 0.025, y, z, r * 0.119, 0.012, nickel),
  ];
}
function steering() {
  const { x, y, z, r } = wheel;
  const at = (i: number) =>
    p(
      x,
      y + r * Math.cos((i * Math.PI) / 16),
      z + r * Math.sin((i * Math.PI) / 16),
    );
  return [
    ...spokes(x, y, z, r, brass),
    ...Array.from({ length: 32 }, (_, i) =>
      tube(at(i), at(i + 1), 0.015, brass),
    ),
    axle(x, y + r, z, 0.019, 0.143, ebony),
    axle(x - 0.123, y + r, z, 0.022, 0.021, brass),
    axle(x - 0.034, y, z, 0.023, 0.014, ebony),
  ];
}
function pivot(
  id: string,
  { x, y, z }: Vec3,
  shapes: Shapes,
  front = true,
): CabPivot {
  return {
    id,
    front,
    axis: front ? y : x,
    horizontal: front ? undefined : y,
    z,
    shapes,
  };
}
export function pivots() {
  return [
    ...scales.map((s) => pivot(s.label, p(0, s.y, s.z), shift(needle(s)))),
    pivot('cutoff', wheel, steering()),
    pivot(
      'regulator',
      regulator,
      handle(regulator, regulatorPath, 0x966347, brass),
    ),
    pivot('drains', drains, handle(drains, drainPath, red, red)),
    pivot(
      'train-brake',
      trainValve,
      handle(trainValve, brakePath, blue, brass),
      false,
    ),
    pivot(
      'loco-brake',
      locoValve,
      handle(locoValve, brakePath, blue, brass),
      false,
    ),
  ];
}
export function angles(v: CabReadings) {
  const values = [
    v.boilerBar,
    v.speed * 3.6,
    5 - (1.5 * v.brake) / 100,
    cylinderBar(profile, v),
  ];
  return [
    ...values.map((value, i) => needleAngle(value / scales[i].max)),
    wheelAngle(v.direction),
    regulatorAngle(v.throttle),
    drainAngle(v.drainsOpen),
    valveAngle(v.brake),
    valveAngle(v.locoBrake),
  ];
}
function valveLabels(letters: ReturnType<typeof createLettering>) {
  for (const [v, text] of [
    [trainValve, 'ZUG'],
    [locoValve, 'LOK'],
  ] as const)
    letters.add(
      { text, size: 32, anchor: [0.5, 0.5], fill: 0xffe6bc, font: 'bold' },
      {
        anchor: p(v.x - 0.09, v.y, v.z - 0.106),
        along: Math.PI / 2,
        kx: 0.00085,
        kz: 0.00085,
        bias: 0,
      },
    );
}
