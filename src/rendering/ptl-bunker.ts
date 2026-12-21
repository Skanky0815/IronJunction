import { point as p } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
import { black, part, sides } from './ptl-gear';
const profile = [
  [1.32, -2.14, 0.28],
  [1.94, -2.42, 0.34],
  [2.26, -2.33, 0.3],
  [2.6, -2.26, 0.3],
  [2.83, -2.38, 0.33],
  [3.27, -2.38, 0.34],
  [3.98, -2.53, 0.61],
];
function course([z, x, w]: number[], i: number) {
  const [h, u, v] = profile[i + 1];
  const at = (s: number) => p(x, s * w, z),
    next = (s: number) => p(u, s * v, h);
  return [
    surface([at(1), at(-1), next(-1), next(1)], black),
    surface(
      [p(-1.64, -w, z), p(-1.64, w, z), p(-1.64, v, h), p(-1.64, -v, h)],
      black,
    ),
    ...sides.flatMap((s) => [
      surface(
        s > 0
          ? [at(s), next(s), p(-1.64, s * v, h), p(-1.64, s * w, z)]
          : [next(s), at(s), p(-1.64, s * w, z), p(-1.64, s * v, h)],
        black,
      ),
      tube(at(s), next(s), 0.019, black),
    ]),
  ];
}
export function bunker() {
  return part('bunker', [
    ...profile.slice(0, -1).flatMap(course),
    box(-2.56, -0.64, 3.98, 0.09, 1.28, 0.044, black),
    box(-1.73, -0.64, 3.98, 0.1, 1.28, 0.044, black),
    ...sides.map((s) =>
      box(-2.47, s * 0.58 - 0.06, 3.98, 0.74, 0.12, 0.044, black),
    ),
    box(-2.47, -0.52, 3.94, 0.74, 1.04, 0.038, black, 'coal'),
    box(-2.15, -0.3, 1.26, 0.52, 0.6, 0.09, black),
    box(-2.39, -0.23, 2.31, 0.1, 0.46, 0.22, black),
    ...sides.flatMap((s) => [
      tube(p(-2.29, s * 0.28, 2.42), p(-2.47, s * 0.46, 1.26), 0.044, black),
      tube(p(-2.83, s * 1.1, 2.16), p(-1.68, s * 1.26, 2.16), 0.022, black),
      tube(p(-2.32, s * 1.17, 1.26), p(-2.32, s * 1.17, 2.16), 0.022, black),
    ]),
  ]);
}
