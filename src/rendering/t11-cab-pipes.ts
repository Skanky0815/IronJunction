import { point as p } from './modular/assembly';
import { box, tube } from './platform-primitives';
import {
  axle,
  upright,
  pipe,
  ring,
  nickel,
  iron,
  red,
  ebony,
} from './cab-hardware';
import { brass, copper, spokes, blue } from './t11-cab-controls';
import { trainValve, locoValve } from './t11-cab-layout';

function distribution() {
  return [
    box(-2.298, -0.12, 2.691, 0.096, 0.264, 0.155, iron, 'iron'),
    box(-2.305, -0.105, 2.705, 0.012, 0.235, 0.127, 0x646665, 'iron'),
    box(-2.314, -0.093, 2.714, 0.015, 0.21, 0.11, ebony, 'iron'),
    ...[-1, 1].flatMap((s) =>
      [-1, 1].map((t) =>
        axle(-2.329, 0.011 + s * 0.088, 2.769 + t * 0.04, 0.008, 0.009, nickel),
      ),
    ),
    ...Array.from({ length: 5 }, (_, i) => {
      const y = -0.083 + i * 0.046;
      return [
        upright(-2.276, y, 2.649, 0.05, 0.016, brass),
        ...pipe(
          [
            p(-2.276, y, 2.65),
            p(-2.276, y, 2.586 + i * 0.012),
            p(-2.272, y - 0.035, 2.546 + i * 0.012),
            p(-2.263, -0.322, 2.424 + i * 0.012),
            p(-2.26, -0.355, 2.378 + i * 0.012),
            p(-2.26, -0.355 - i * 0.012, 2.247),
          ],
          0.0055,
          i % 2 ? copper : nickel,
        ),
      ];
    }).flat(),
  ];
}
function feed(y: number, s: number) {
  return [
    ...pipe(
      [
        p(-2.253, y, 2.96),
        p(-2.284, y, 2.86),
        p(-2.303, y + 0.027 * s, 2.816),
        p(-2.303, y + 0.027 * s, 2.64),
        p(-2.299, y + 0.072 * s, 2.581),
        p(-2.264, y + 0.14 * s, 2.535),
      ],
      0.014,
      copper,
    ),
    upright(-2.286, y, 2.815, 0.068, 0.024, brass),
    upright(-2.3, y + 0.027 * s, 2.642, 0.044, 0.026, nickel),
    axle(-2.2, y, 2.763, 0.071, 0.089, ebony),
    ...ring(-2.293, y, 2.763, 0.061, 0.012, brass),
    axle(-2.293, y, 2.763, 0.027, 0.063, nickel),
    ...spokes(-2.348, y, 2.763, 0.057, 0x9e3529, 4),
  ];
}
function lubricator() {
  return [
    box(-2.32, 0.128, 2.433, 0.09, 0.121, 0.137, 0x656665, 'iron'),
    upright(-2.276, 0.19, 2.373, 0.062, 0.032, brass),
    upright(-2.276, 0.19, 2.568, 0.049, 0.043, nickel),
    upright(-2.276, 0.19, 2.61, 0.043, 0.018, ebony),
    ...pipe(
      [
        p(-2.277, 0.19, 2.39),
        p(-2.27, 0.19, 2.288),
        p(-2.27, 0.214, 2.254),
        p(-2.271, 0.412, 2.202),
        p(-2.272, 0.475, 2.111),
      ],
      0.009,
      brass,
    ),
    ...[-1, 1].map((s) =>
      axle(-2.321, 0.19 + s * 0.039, 2.5, 0.008, 0.012, ebony),
    ),
  ];
}
function brakeFeed() {
  const { x, y, z } = trainValve;
  return [
    tube(p(x, y, z - 0.19), locoValve, 0.036, blue),
    upright(x, y, z - 0.294, 0.065, 0.048, nickel),
    upright(x, y, z - 0.266, 0.027, 0.051, brass),
    ...brakeReturn(),
    ...pipe(
      [
        p(-2.221, 0.365, 3.158),
        p(-2.217, 0.365, 3.016),
        p(-2.216, 0.424, 2.932),
        p(-2.221, 0.682, 2.856),
        p(-2.221, 0.783, 2.695),
        p(x, y, 2.695),
      ],
      0.019,
      iron,
    ),
    box(-2.284, 0.44, 2.91, 0.068, 0.047, 0.07, nickel),
    ...[-1, 1].map((s) =>
      axle(-2.286, 0.465, 2.945 + s * 0.019, 0.008, 0.007, ebony),
    ),
  ];
}
function link() {
  return [
    axle(-2.196, -0.225, 2.319, 0.046, 0.179, iron),
    axle(-2.357, -0.225, 2.319, 0.031, 0.042, nickel),
    tube(p(-2.354, -0.225, 2.319), p(-2.355, -0.455, 2.24), 0.023, 0x795b43),
    axle(-2.25, -0.455, 2.24, 0.018, 0.137, brass),
    upright(-2.351, -0.455, 2.18, 0.098, 0.019, red),
    ...pipe(
      [
        p(-2.333, -0.19, 2.92),
        p(-2.36, -0.44, 2.52),
        p(-2.369, -0.232, 2.378),
        p(-2.371, -0.225, 2.319),
      ],
      0.018,
      steel,
    ),
  ];
}
const steel = 0x75787a;
export const fittings = () => [
  ...distribution(),
  ...feed(-0.202, -1),
  ...lubricator(),
  ...brakeFeed(),
  ...link(),
];
function brakeReturn() {
  const { x, y, z } = trainValve;
  return pipe(
    [
      p(x, y + 0.068, z - 0.123),
      p(x - 0.075, y + 0.133, z - 0.123),
      p(x - 0.127, y + 0.133, z - 0.185),
      p(x - 0.127, y + 0.133, 2.34),
      p(x - 0.101, y + 0.07, 2.28),
    ],
    0.012,
    copper,
  );
}
