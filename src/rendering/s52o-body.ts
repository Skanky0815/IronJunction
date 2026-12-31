import { S52O as g } from '../shared/s3-geometry';
import { point as p } from './modular/assembly';
import { box, tube, surface } from './platform-primitives';
import { G3 as c, g3Part } from './g3-spec';
import { uprightRevolve } from './g3-shapes';
import { smokeboxFittings } from './g3-smokebox';
import { boilerRing } from './boiler-ring';
import { CAB_GLASS_ALPHA } from './p8-cab-front';

const at = (x: number) => p(x, 0, g.boilerZ);
function gerdaTop() {
  return [
    ...gerdaChimney(),
    ...uprightRevolve(
      4.38,
      0,
      [
        [3.08, 0.46],
        [3.29, 0.405],
        [3.81, 0.405],
        [3.89, 0.37],
        [3.97, 0.25],
        [4.01, 0.035],
      ],
      c.green,
    ),
    box(g.sand.x - 0.31, -0.32, 3.14, 0.62, 0.64, g.sand.z - 3.18, c.green),
    tube(p(0.04, 0, 3.13), p(0.04, 0, 3.4), 0.21, c.green),
    ...[-0.11, 0.11].map((y) =>
      tube(p(0.04, y, 3.38), p(0.04, y, g.valve.z), 0.043, c.brass),
    ),
    tube(p(0.04, -0.15, g.valve.z), p(0.04, 0.15, g.valve.z), 0.035, c.black),
  ];
}
export function gerdaBoiler() {
  return [
    g3Part('boiler', [
      tube(at(-0.34), at(5.18), 0.77, c.green),
      tube(at(5.18), at(6.5), 0.79, c.black),
      box(-0.32, -0.646, 1.52, 1.82, 1.292, 1.02, c.green),
      box(5.28, -0.56, 1.62, 1.15, 1.12, 0.35, c.black),
      ...[0.48, 1.53, 2.52, 3.75, 5.17, 6.46].map((x) =>
        boilerRing(x, {
          boilerZ: g.boilerZ,
          boilerRadius: x >= 5.17 ? 0.79 : 0.77,
        }),
      ),
      ...gerdaTop(),
    ]),
    ...smokeboxFittings().map((part) => ({
      ...part,
      origin: p(0, 0, g.boilerZ - c.boilerZ),
    })),
  ];
}
export function gerdaWindows(s: number) {
  const y = s * 1.35;
  return [-1.525, -0.845].flatMap((x) => {
    const corners = [
      p(x - 0.26, y, 2.485),
      p(x + 0.26, y, 2.485),
      p(x + 0.26, y, 3.215),
      p(x - 0.26, y, 3.215),
    ];
    if (s > 0) corners.reverse();
    return [
      { ...surface(corners, c.glass), alpha: CAB_GLASS_ALPHA },
      ...[-1, 1].flatMap((d) => [
        box(
          x + d * 0.277 - 0.022,
          y - 0.021,
          2.447,
          0.044,
          0.042,
          0.806,
          c.greenLight,
        ),
        box(
          x - 0.26,
          y - 0.021,
          2.85 + d * 0.385 - 0.02,
          0.52,
          0.042,
          0.04,
          c.greenLight,
        ),
      ]),
    ];
  });
}
function gerdaChimney() {
  return uprightRevolve(
    g.chimney.x,
    0,
    [
      [3.16, 0.31],
      [3.23, 0.225],
      [3.31, 0.211],
      [4.12, 0.25],
      [4.14, 0.263],
      [4.2, 0.263],
      [4.2, 0.203],
      [4.04, 0.203],
    ],
    c.black,
  );
}
