import { point as p } from './modular/assembly';
import { tube, box } from './platform-primitives';
import { extrude } from './t11-tank-body';
import { T11, t11Part } from './t11-spec';
import { cityLayouts } from './t11-layout';

const { black, green, greenLight } = T11;
const z = cityLayouts.t20.boilerZ;

function fasteners() {
  return Array.from({ length: 12 }, (_, i) => {
    const a = ((i + 0.5) * Math.PI) / 6;
    const at = (x: number, r: number) =>
      p(x, r * Math.cos(a), z + r * Math.sin(a));
    return [
      tube(at(5.96, 0.89), at(6.036, 0.89), 0.034, greenLight),
      tube(at(6.022, 0.89), at(6.022, 0.784), 0.025, green),
    ];
  }).flat();
}
function wheel() {
  const at = (i: number) =>
    p(
      6.112,
      0.14 * Math.cos((i * Math.PI) / 8),
      z + 0.14 * Math.sin((i * Math.PI) / 8),
    );
  return [
    tube(p(5.98, 0, z), p(6.14, 0, z), 0.046, green),
    ...Array.from({ length: 16 }, (_, i) =>
      tube(at(i), at(i + 1), 0.015, greenLight),
    ),
    ...[0, 4].map((i) => tube(at(i), at(i + 8), 0.013, greenLight)),
  ];
}
export function borsigDoor() {
  const axis = (x: number) => p(x, 0, z);
  return t11Part('smokebox-door', [
    tube(axis(5.89), axis(5.961), 0.865, black),
    tube(axis(5.961), axis(5.998), 0.805, black),
    ...fasteners(),
    ...wheel(),
    ...[-0.31, 0.31].flatMap((h) => [
      tube(p(6.022, -0.79, z + h), p(6.022, -0.33, z + h), 0.031, green),
      tube(
        p(6.03, -0.79, z + h - 0.075),
        p(6.03, -0.79, z + h + 0.075),
        0.046,
        greenLight,
      ),
    ]),
    ...[-1, 1].map((s) =>
      tube(p(6.013, s * 0.21, z), p(6.013, s * 0.68, z), 0.017, greenLight),
    ),
  ]);
}
export function borsigApron() {
  return t11Part('front-apron', [
    ...extrude(
      [
        [5.64, 2.1],
        [5.72, 2.1],
        [6.58, 1.21],
        [6.46, 1.21],
      ],
      -0.62,
      1.24,
      green,
    ),
    ...[-1, 1].flatMap((s) => [
      tube(p(5.69, s * 0.62, 2.1), p(6.54, s * 0.62, 1.215), 0.026, black),
      tube(p(5.6, s * 0.56, 2.065), p(6.16, s * 1.17, 1.21), 0.026, black),
      box(5.6, s * 0.53 - 0.043, 1.21, 0.1, 0.086, 0.89, black),
      tube(p(6.72, s * 1.21, 1.21), p(6.72, s * 1.21, 1.77), 0.019, black),
      tube(p(6.72, s * 1.21, 1.77), p(6.72, s * 1.21, 1.81), 0.031, greenLight),
    ]),
  ]);
}
