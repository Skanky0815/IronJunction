import {
  t161Profile as profile,
  type CabReadings,
} from '../shared/cab-profile';
import { parts, t161Layout } from './t161-cab-layout';
import { cabModel } from './cab-model';
import { dial, dialText, type Scale } from './cab-gauges';
import { createLettering } from './lettering/lettering';
import {
  tankAngles,
  tankPivots,
  shift,
  valveLabels,
  brass,
  copper,
} from './tank-cab-controls';
import { point as p } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
import { CAB_INSIDE as paint } from './cab-interior';
import { pipe, ebony, iron, ring, axle } from './cab-hardware';
import { backhead } from './t161-backhead';

const scales: Scale[] = [
  {
    y: -0.172,
    z: 3.388,
    r: 0.163,
    max: profile.gauges.boilerBar,
    limit: profile.boilerBar,
    divisions: 8,
    label: 'KESSEL',
    unit: 'bar',
  },
  {
    y: 0.165,
    z: 3.39,
    r: 0.151,
    max: profile.gauges.speedKmh,
    limit: profile.maxSpeed,
    divisions: 6,
    label: profile.label,
    unit: 'km/h',
  },
  {
    y: -0.46,
    z: 3.239,
    r: 0.119,
    max: profile.gauges.pipeBar,
    limit: profile.brakes.pipeBar,
    divisions: 5,
    label: 'LEITUNG',
    unit: 'bar',
  },
  {
    y: 0.46,
    z: 3.239,
    r: 0.123,
    max: profile.gauges.brakeBar,
    limit: profile.brakes.cylinderBar,
    divisions: 6,
    label: 'BREMSE',
    unit: 'bar',
  },
];
const valve = 0x275953;
const offset = -0.778;
const panel = { scales, profile, parts, offset, rim: 0xab3022, valve };
export const angles = (v: CabReadings) => tankAngles(v, panel);
export const pivots = () => tankPivots(panel);
function gauges() {
  return scales.flatMap((s) => [
    ...shift(dial(s), offset),
    ...ring(-2.804, s.y, s.z, s.r * 1.012, 0.009, brass, 40),
    ...pipe(
      [
        p(-2.717, s.y, s.z),
        p(-2.717, s.y, s.z - 0.182),
        p(-2.711, s.y * 0.76, 3.015),
        p(-2.641, s.y * 0.76, 2.951),
      ],
      0.014,
      copper,
    ),
    axle(-2.602, s.y, s.z, 0.05, 0.061, iron),
  ]);
}
function lettering() {
  const letters = createLettering();
  scales.forEach((s) => dialText(letters, s, offset));
  valveLabels(letters, parts);
  letters.add(
    {
      text: 'K.P.E.V.   T 16.1',
      size: 32,
      anchor: [0.5, 0.5],
      fill: brass,
      font: 'bold',
    },
    {
      anchor: p(-2.732, 0, 2.352),
      along: Math.PI / 2,
      kx: 0.00121,
      kz: 0.00121,
      bias: 0,
    },
  );
  return letters;
}
function ceiling() {
  const at = (x: number, i: number) =>
    p(x, (1.375 * i) / 8, 4.062 - 0.372 * (i / 8) ** 2);
  return Array.from({ length: 16 }, (_, i) => {
    const a = i - 8,
      b = a + 1;
    return [
      surface(
        [at(-4.76, a), at(-4.76, b), at(-2.34, b), at(-2.34, a)],
        paint,
        'timber',
      ),
      ...[-4.18, -3.3, -2.433].map((x) =>
        tube(at(x, a), at(x, b), 0.018, iron),
      ),
    ];
  }).flat();
}
function lining() {
  return [
    ...ceiling(),
    box(-4.165, -1.37, 1.6, 0.026, 2.74, 1.14, paint, 'iron'),
    box(-4.133, -0.5, 1.605, 0.046, 1, 0.715, iron, 'iron'),
    box(-4.083, -0.433, 1.665, 0.015, 0.866, 0.572, ebony, 'iron'),
    box(-4.159, -1.372, 2.763, 0.064, 2.744, 0.031, iron),
    ...[-1, 1].flatMap((s) => [
      tube(p(-4.75, s * 0.734, 2.78), p(-4.75, s * 0.734, 3.66), 0.027, ebony),
      box(-4.148, s * 1.36 - 0.007, 1.62, 1.792, 0.014, 1.104, paint, 'iron'),
      box(-4.156, s * 1.326 - 0.021, 2.712, 1.808, 0.073, 0.046, iron),
      box(-4.074, s * 0.395 - 0.021, 1.654, 0.022, 0.042, 0.599, iron),
    ]),
  ];
}
const cab = <Id extends 't161' | 't161el'>(cutaway: boolean, id: Id) =>
  cabModel({
    id,
    layout: t161Layout,
    fixed: () => [
      ...backhead(valve),
      ...gauges(),
      ...(cutaway ? [] : lining()),
    ],
    pivots,
    angles,
    lettering,
  });
export const createT161Cab = cab(false, profile.id);
export const createT161ElCab = cab(false, 't161el');
export const createT161Cutaway = cab(true, profile.id);
