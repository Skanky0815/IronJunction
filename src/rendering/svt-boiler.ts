import { point as p } from './modular/assembly';
import { box, tube, surface } from './platform-primitives';
import { T11, t11Part } from './t11-spec';
import { cityLayouts } from './t11-layout';
const g = cityLayouts.svt;
const { green, greenLight, black, brass, red } = T11;
const sides = [-1, 1];
const at = (x: number) => p(x, 0, g.boilerZ);
export function berggeistBoiler() {
  return [
    t11Part('boiler', [
      tube(at(-2.116), at(2.158), 0.571, green),
      ...[-1.42, -0.777, 0.327, 1.826, 2.114].map((x) =>
        tube(at(x), at(x + 0.033), 0.586, black),
      ),
      box(-0.664, -0.293, 2.36, 0.588, 0.586, 0.482, green),
      ...valves(),
      ...sides.flatMap(pipes),
    ]),
    dome(),
    chimney(),
    smokebox(),
  ];
}
function dome() {
  const q = (z: number) => p(1.14, 0, z);
  return t11Part('steam-dome', [
    tube(q(2.304), q(3.105), 0.408, green),
    tube(q(3.08), q(3.122), 0.424, greenLight),
    ...domeCap(),
    tube(p(0.292, 0, 2.45), p(0.292, 0, 3.585), 0.019, black),
    tube(p(0.292, 0, 3.585), p(1.25, 0, 3.585), 0.018, black),
    tube(q(3.51), q(3.602), 0.046, brass),
  ]);
}
function smokebox() {
  return t11Part('smokebox', [
    tube(at(2.145), at(3.235), 0.591, black),
    box(2.238, -0.54, 1.21, 0.96, 1.08, 0.577, black),
    tube(at(3.232), at(3.283), 0.542, black),
    tube(at(3.283), at(3.344), 0.481, black),
    ...doorClamps(),
    tube(at(3.344), at(3.44), 0.068, brass),
    tube(at(3.44), p(3.44, 0, 1.63), 0.021, black),
    ...sides.map((s) =>
      tube(
        p(3.35, s * 0.14, 2.06),
        p(3.35, s * 0.459, 2.06),
        0.026,
        greenLight,
      ),
    ),
  ]);
}
function chimneyShell() {
  const q = (i: number, z: number, radius: number) =>
    p(
      g.chimney + radius * Math.cos((i * Math.PI) / 10),
      radius * Math.sin((i * Math.PI) / 10),
      z,
    );
  return q;
}
function chimney() {
  const q = chimneyShell();
  return t11Part('chimney', [
    tube(p(g.chimney, 0, 2.4), p(g.chimney, 0, 2.469), 0.317, black),
    tube(p(g.chimney, 0, 2.464), p(g.chimney, 0, 2.531), 0.243, black),
    tube(p(g.chimney, 0, 2.816), p(g.chimney, 0, 2.856), 0.184, black),
    tube(p(g.chimney, 0, 2.37), p(g.chimney, 0, 2.84), 0.172, black),
    ...Array.from({ length: 20 }, (_, i) =>
      surface(
        [
          q(i, 2.84, 0.172),
          q(i + 1, 2.84, 0.172),
          q(i + 1, g.height, 0.242),
          q(i, g.height, 0.242),
        ],
        black,
      ),
    ),
    tube(
      p(g.chimney, 0, g.height - 0.039),
      p(g.chimney, 0, g.height),
      0.256,
      black,
    ),
  ]);
}

function pipes(s: number) {
  return [
    tube(
      p(-2.128, s * 0.579, 2.364),
      p(3.186, s * 0.579, 2.364),
      0.022,
      greenLight,
    ),
    ...[-1.316, -0.18, 1.211, 2.077, 3.12].map((x) =>
      tube(p(x, s * 0.305, 2.364), p(x, s * 0.579, 2.364), 0.019, black),
    ),
    tube(
      p(-0.38, s * 0.284, 2.565),
      p(0.698, s * 0.693, 1.18),
      0.023,
      greenLight,
    ),
    tube(p(0.698, s * 0.693, 1.14), p(0.91, s * 0.716, 0.091), 0.02, red),
  ];
}

function domeCap() {
  const at = (i: number, j: number) => {
    const a = (i * Math.PI) / 8,
      b = (j * Math.PI) / 14,
      r = 0.405 * Math.cos(b);
    return p(
      1.14 + r * Math.cos(a),
      r * Math.sin(a),
      3.122 + 0.396 * Math.sin(b),
    );
  };
  return Array.from({ length: 16 }, (_, i) =>
    Array.from({ length: 7 }, (_, j) =>
      surface(
        [
          at(i, j),
          at(i + 1, j),
          at(i + 1, j + 1),
          ...(j < 6 ? [at(i, j + 1)] : []),
        ],
        green,
      ),
    ),
  ).flat();
}

function doorClamps() {
  return Array.from({ length: 10 }, (_, i) => {
    const a = (i * Math.PI) / 5;
    const pt = (r: number) =>
      p(3.353, r * Math.cos(a), g.boilerZ + r * Math.sin(a));
    return tube(pt(0.426), pt(0.515), 0.021, black);
  });
}
function valves() {
  return [
    tube(p(-1.836, 0, 2.336), p(-1.836, 0, 2.72), 0.218, green),
    ...sides.flatMap((s) => [
      tube(
        p(-1.836 + s * 0.091, 0, 2.72),
        p(-1.836 + s * 0.091, 0, 3.006),
        0.042,
        brass,
      ),
      tube(
        p(-1.836 + s * 0.091, 0, 2.977),
        p(-1.836 + s * 0.091, 0, 3.118),
        0.059,
        greenLight,
      ),
      tube(
        p(-2.115, s * 0.31, 2.557),
        p(-0.455, s * 0.31, 2.557),
        0.018,
        greenLight,
      ),
      tube(p(-0.455, s * 0.31, 2.557), p(-0.455, s * 0.31, 2.38), 0.02, black),
    ]),
  ];
}
