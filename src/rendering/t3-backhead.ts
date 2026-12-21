import { point as p } from './modular/assembly';
import { tube, box } from './platform-primitives';
import {
  axle,
  ebony,
  iron,
  pipe,
  ring,
  upright,
  type Shapes,
} from './t3-cab-fittings';

const steel = 0x808689,
  rim = 0x606360,
  worn = 0x978572;
function bolt(x: number, y: number, z: number, r = 0.012) {
  return [
    axle(x, y, z, r * 1.35, 0.008, ebony),
    axle(x - 0.007, y, z, r, 0.012, steel),
  ];
}
function strap(z: number) {
  return [
    box(-2.123, -0.151, z - 0.021, 0.026, 0.349, 0.042, worn, 'iron'),
    axle(-2.097, -0.15, z, 0.021, 0.026, worn),
    box(-2.118, 0.171, z - 0.021, 0.099, 0.072, 0.042, rim, 'iron'),
    upright(-2.069, 0.229, z - 0.041, 0.082, 0.033, iron),
    ...bolt(-2.123, -0.104, z),
    ...bolt(-2.123, 0.115, z),
  ];
}
function door() {
  return [
    box(-2.025, -0.32, 1.486, 0.107, 0.64, 0.554, iron, 'iron'),
    box(-2.151, -0.339, 2.025, 0.212, 0.678, 0.025, rim, 'iron'),
    ...[-1, 1].flatMap((side) =>
      Array.from({ length: 7 }, (_, i) =>
        axle(-2.024, side * 0.293, 1.551 + i * 0.068, 0.011, 0.005, ebony),
      ),
    ),
    axle(-2.022, 0, 1.771, 0.226, 0.029, ebony),
    ...ring(-2.054, 0, 1.771, 0.219, 0.019, rim),
    axle(-2.054, 0, 1.771, 0.186, 0.043, 0x64635a),
    ...ring(-2.099, 0, 1.771, 0.178, 0.009, 0x48433a),
    ...strap(1.684),
    ...strap(1.84),
    upright(-2.069, 0.229, 1.603, 0.337, 0.017, steel),
    ...[-1, 1].map((side) =>
      box(-2.069, 0.201, 1.762 + side * 0.149, 0.052, 0.059, 0.031, steel),
    ),
    axle(-2.037, -0.217, 1.772, 0.032, 0.106, rim),
    tube(p(-2.139, -0.217, 1.772), p(-2.139, -0.372, 1.772), 0.015, steel),
    ...[-1, 1].flatMap((i) => bolt(-2.026, i * 0.217, 1.553, 0.016)),
  ];
}
function washout(y: number, z: number) {
  return [
    axle(-1.929, y, z, 0.099, 0.014, ebony),
    ...ring(-1.945, y, z, 0.098, 0.012, rim),
    axle(-1.945, y, z, 0.063, 0.013, steel),
    axle(-1.958, y, z, 0.049, 0.016, iron),
    ...bolt(-1.974, y, z, 0.025),
  ];
}
function seam(z: number, w: number) {
  const n = Math.floor(w / 0.106);
  return [
    box(-1.936, -w, z - 0.004, 0.008, 2 * w, 0.008, ebony),
    ...Array.from({ length: 2 * n + 1 }, (_, i) =>
      bolt(-1.931, (i - n) * 0.106, z + 0.026),
    ).flat(),
  ];
}
function lubricator() {
  return [
    box(-2.146, -0.552, 2.474, 0.212, 0.31, 0.196, iron, 'iron'),
    box(-2.157, -0.563, 2.653, 0.223, 0.332, 0.028, rim, 'iron'),
    box(-2.15, -0.49, 2.532, 0.009, 0.176, 0.067, steel),
    box(-2.153, -0.482, 2.54, 0.005, 0.16, 0.051, ebony),
    ...Array.from({ length: 5 }, (_, i) =>
      upright(-2.075, -0.51 + i * 0.056, 2.68, 0.039, 0.018, rim),
    ),
    ...Array.from({ length: 6 }, (_, i) => oilLine(i)).flat(),
    ...[-0.529, -0.266].flatMap((y) => [
      ...bolt(-2.146, y, 2.496),
      ...bolt(-2.146, y, 2.629),
    ]),
  ];
}
function oilLine(i: number) {
  const y = -0.52 + i * 0.047,
    z = 2.384 - i * 0.021;
  return [
    upright(-2.081, y, 2.423, 0.053, 0.015, steel),
    upright(-2.081, y, 2.438, 0.019, 0.02, iron),
    ...pipe(
      [
        p(-2.081, y, 2.426),
        p(-2.081, y, z + 0.029),
        p(-2.081, y - 0.024, z),
        p(-2.081, -0.591, z - 0.051),
        p(-2.043, -0.631, z - 0.062),
        p(-1.82, -0.633, z - 0.062),
      ],
      0.0075,
      0x55595a,
    ),
  ];
}
function riser(y: number) {
  return [
    upright(-2.062, y, 1.477, 1.24, 0.032, iron),
    ...[1.49, 1.89, 2.201, 2.49, 2.68].flatMap((z) => [
      upright(-2.062, y, z, 0.047, 0.049, ebony),
      upright(-2.062, y, z + 0.008, 0.012, 0.051, steel),
    ]),
    upright(-2.062, y, 2.7, 0.128, 0.065, iron),
    upright(-2.062, y, 2.813, 0.031, 0.071, rim),
    upright(-2.062, y, 2.844, 0.081, 0.035, iron),
    ...pipe(
      [
        p(-2.062, y, 2.758),
        p(-2.062, y * 0.76, 2.758),
        p(-2.062, y * 0.678, 2.808),
        p(-1.819, y * 0.678, 2.808),
      ],
      0.031,
      iron,
    ),
  ];
}
export function backheadDetails(): Shapes {
  return [
    ...door(),
    ...seam(2.109, 0.591),
    ...seam(2.477, 0.509),
    ...washout(-0.45, 1.995),
    ...washout(0.45, 1.995),
    ...lubricator(),
    ...riser(-0.698),
    ...riser(0.592),
    ...[-1, 1].flatMap((side) =>
      Array.from({ length: 6 }, (_, i) =>
        bolt(-1.931, side * 0.565, 1.543 + i * 0.088),
      ).flat(),
    ),
    box(-2.121, -0.856, 1.478, 0.24, 0.231, 0.572, iron, 'iron'),
    box(-2.135, -0.867, 2.049, 0.265, 0.253, 0.035, ebony, 'iron'),
    upright(-2.035, -0.795, 2.084, 0.599, 0.021, 0x8c8271),
  ];
}
