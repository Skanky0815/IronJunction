import { point } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { axleHousing } from './express-coach-bogie-frame';

const iron = 0x191b1c;
const edge = 0x282a2b;
const shadow = 0x0d0e0f;
const ends = [-1, 1];
export function bayBogieFrame(side: number, base: number) {
  const y = side * 1.04,
    axle = base / 2;
  return [
    box(-axle - 0.39, y - 0.072, 0.9, base + 0.78, 0.144, 0.146, iron),
    box(-axle - 0.38, y - 0.085, 1.028, base + 0.76, 0.17, 0.036, edge),
    box(-axle - 0.28, y - 0.071, 0.262, base + 0.56, 0.142, 0.094, iron),
    box(-axle - 0.26, y - 0.085, 0.257, base + 0.52, 0.17, 0.03, edge),
    ...ends.flatMap((s) => [
      ...axleHousing(s * axle, y, side).map((shape) => ({
        ...shape,
        color: shape.kind === 'tube' ? edge : iron,
      })),
      ...spring(s * axle, y, side),
      ...hanger(s * (axle + 0.365), y),
      tube(
        point(s * (axle - 0.27), y, 0.88),
        point(s * (axle - 0.59), y, 0.34),
        0.052,
        iron,
      ),
      box(s * 0.337 - 0.039, y - 0.085, 0.35, 0.078, 0.17, 0.56, edge),
    ]),
    ...bolster(y, side),
  ];
}
function spring(x: number, y: number, side: number) {
  const face = y + side * 0.122;
  return [
    ...[0.48, 0.395, 0.31].flatMap((span, i) =>
      ends.map((s) => {
        const z = 0.843 - i * 0.048;
        return tube(
          point(x, face, z),
          point(x + s * span, face, z + 0.098),
          0.026,
          i === 1 ? iron : edge,
        );
      }),
    ),
    box(x - 0.072, face - 0.063, 0.714, 0.144, 0.126, 0.182, iron),
    ...ends.map((s) =>
      box(x + s * 0.46 - 0.032, face - 0.05, 0.83, 0.064, 0.1, 0.152, shadow),
    ),
  ];
}
function hanger(x: number, y: number) {
  return [
    box(x - 0.04, y - 0.045, 0.44, 0.08, 0.09, 0.49, shadow),
    ...Array.from({ length: 5 }, (_, i) =>
      box(x - 0.07, y - 0.072, 0.49 + i * 0.066, 0.14, 0.144, 0.038, iron),
    ),
  ];
}
function bolster(y: number, side: number) {
  return [
    box(-0.29, y - 0.07, 0.4, 0.58, 0.14, 0.42, shadow),
    ...[0.4, 0.78].map((z) => box(-0.3, y - 0.11, z, 0.6, 0.22, 0.07, iron)),
    ...[-0.145, 0.145].flatMap((x) =>
      Array.from({ length: 5 }, (_, i) =>
        box(
          x - 0.113,
          y + side * 0.087 - 0.048,
          0.48 + i * 0.061,
          0.226,
          0.096,
          0.036,
          edge,
        ),
      ),
    ),
  ];
}
