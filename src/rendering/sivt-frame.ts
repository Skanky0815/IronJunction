import { point as p } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { T11 as c, t11Part } from './t11-spec';
import { extrude } from './t11-tank-body';
import { t11CrossheadGuide } from './t11-crosshead';
import { dresdenDrive, dresdenGuide } from './t51-drive';
const { black, red, green, darkRed } = c;
function deck(x: number, y: number, l: number, w: number) {
  return {
    ...box(x, y, 1.36, l, w, 0.082, red),
    faceStyles: {
      zMax: { color: black, material: 'locomotivePaint' as const },
    },
  };
}
export function dresdenDeck() {
  return [
    deck(-5.315, -1.35, 3.575, 2.7),
    deck(1.74, -1.35, 2.22, 2.7),
    deck(-1.74, -0.67, 3.48, 1.34),
    ...[-1, 1].flatMap((s) => [
      deck(-1.74, s * 1.17 - 0.18, 3.48, 0.36),
      deck(-0.28, s * 0.83 - 0.16, 0.56, 0.32),
      ...frontStep(s),
      ...brakes(s),
    ]),
    box(4.14, -1.35, 1.18, 1.175, 2.7, 0.065, black),
  ];
}
function frontStep(s: number) {
  const rail = (x: number, z: number) => p(x, s * 1.245, z);
  return [
    ...extrude(
      [
        [3.96, 1.36],
        [3.984, 1.245],
        [4.044, 1.194],
        [4.14, 1.18],
        [4.14, 1.245],
        [4.086, 1.266],
        [4.047, 1.31],
        [4.023, 1.442],
        [3.96, 1.442],
      ],
      s * 0.675 - 0.675,
      1.35,
      black,
    ),
    tube(rail(5.02, 1.245), rail(5.02, 1.56), 0.017, black),
    tube(rail(5.02, 1.56), rail(5.09, 1.63), 0.017, black),
    tube(rail(5.09, 1.63), rail(5.2, 1.63), 0.017, black),
    tube(rail(5.2, 1.63), rail(5.26, 1.56), 0.017, black),
    tube(rail(5.26, 1.56), rail(5.26, 1.245), 0.017, black),
    box(4.14, s * 0.659 - 0.014, 0.364, 0.87, 0.028, 0.03, darkRed),
    box(4.14, s * 0.659 - 0.014, 0.364, 0.03, 0.028, 0.74, darkRed),
    tube(p(-4.81, s * 0.57, 0.56), p(-4.81, s * 0.57, 1.1), 0.065, red),
  ];
}
function brakes(s: number) {
  const at = (x: number, z: number) => p(x, s * 0.925, z);
  return [
    tube(at(-3.88, 0.64), at(-1.91, 0.56), 0.02, red),
    tube(at(-1.91, 0.56), at(-1.22, 1.36), 0.022, red),
    ...[-1.86, 0.144].flatMap((x) => [
      tube(at(x - 0.09, 1.36), at(x, 0.47), 0.033, red),
      box(x - 0.043, s * 0.774 - 0.083, 0.63, 0.084, 0.166, 0.32, black),
      tube(at(x, 0.49), p(x, s * 0.66, 0.49), 0.034, darkRed),
    ]),
  ];
}
export function dresdenGear(s: number) {
  const y = s * 1.12,
    z = dresdenDrive.pistonZ;
  const q = (x: number) => p(x, y, z);
  return [
    t11Part('cylinder:' + s, [
      tube(q(2.04), q(2.79), 0.32, green),
      ...[2, 2.78].map((x) => tube(q(x), q(x + 0.05), 0.334, black)),
      box(2.04, y - 0.288, z, 0.75, 0.576, 0.574, green),
      box(2.02, y - 0.3, 1.34, 0.79, 0.6, 0.046, black),
      tube(q(2.83), q(2.924), 0.103, black),
      tube(q(1.94), q(2), 0.097, black),
    ]),
    t11Part('piston-tail:' + s, [tube(q(2.92), q(3.05), 0.052, black)]),
    t11Part('crosshead-guide:' + s, t11CrossheadGuide(s, dresdenGuide)),
    t11Part('motion-bracket:' + s, [
      box(0.32, s * 1.14 - 0.045, 1.055, 0.14, 0.09, 0.305, red),
      tube(p(0.39, s * 1.06, 1.055), p(0.39, s * 1.22, 1.055), 0.074, red),
    ]),
  ];
}
