import { xiBunkerLine } from './xiht-lining';
import { point as p } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { extrude } from './t11-tank-body';
import { T11, t11Part } from './t11-spec';
const { black, green, greenLight, red } = T11;
const sides = [-1, 1];
function bunkerBody() {
  return extrude(
    [
      [-5.49, 1.56],
      [-4.685, 1.56],
      [-4.685, 2.805],
      [-5.72, 2.805],
      [-5.72, 2.598],
      [-5.49, 1.861],
    ],
    -1.31,
    2.62,
    green,
  );
}
export function xiBunker() {
  return t11Part('coal-bunker', [
    ...bunkerBody(),
    box(-5.743, -1.329, 2.805, 1.058, 2.658, 0.045, black),
    box(-5.679, -1.18, 2.85, 0.939, 2.36, 0.035, 0x211c19, 'coal'),
    ...xiBunkerLine(),
    ...sides.flatMap((s) => [
      ...[1.986, 2.365].map((z) =>
        box(-5.365, s * 1.347 - 0.064, z, 0.322, 0.128, 0.041, black),
      ),
      tube(
        p(-5.726, s * 1.17, 2.606),
        p(-5.726, s * 1.17, 2.807),
        0.023,
        greenLight,
      ),
    ]),
  ]);
}
export function xiSteps(s: number) {
  const at = (x: number, z: number) => p(x, s * 1.326, z);
  return [
    ...[-4.399, -3.757].map((x) =>
      tube(at(x, 0.342), at(x, 1.542), 0.026, red),
    ),
    ...[0.358, 0.74, 1.121].map((z) =>
      box(-4.455, s * 1.355 - 0.137, z, 0.75, 0.274, 0.042, red),
    ),
    box(-4.327, s * 1.075 - 0.205, 0.812, 0.503, 0.41, 0.666, red),
    box(-5.464, s * 1.312 - 0.019, 1.478, 6.021, 0.038, 0.082, red),
    box(0.63, s * 1.312 - 0.019, 1.615, 4.12, 0.038, 0.079, red),
    box(0.556, s * 1.312 - 0.019, 1.478, 0.074, 0.038, 0.216, red),
    box(4.698, s * 1.27 - 0.04, 1.245, 0.052, 0.08, 0.37, black),
    tube(p(4.73, s * 1.29, 1.56), p(4.93, s * 1.29, 1.25), 0.03, black),
    tube(p(4.89, s * 1.14, 0.88), p(4.969, s * 1.14, 0.88), 0.148, black),
  ];
}
export function xiFront() {
  return t11Part('front-fittings', [
    box(4.94, -0.595, 1.245, 0.158, 1.19, 0.51, black),
    ...sides.flatMap((s) => [
      tube(p(5.09, s * 0.621, 1.234), p(5.09, s * 0.621, 1.699), 0.024, black),
      tube(p(5.09, s * 0.621, 1.699), p(4.781, s * 0.621, 1.699), 0.024, black),
      tube(p(4.902, s * 0.61, 3.271), p(4.902, s * 0.853, 2.921), 0.026, black),
      tube(
        p(4.902, s * 0.853, 2.921),
        p(4.902, s * 0.853, 2.137),
        0.026,
        black,
      ),
      tube(
        p(4.902, s * 0.853, 2.137),
        p(4.902, s * 0.655, 2.137),
        0.026,
        black,
      ),
      ...cylinderBolts(s),
    ]),
  ]);
}

function cylinderBolts(s: number) {
  return [0.88, 1.339].flatMap((z, i) =>
    Array.from({ length: i ? 6 : 10 }, (_, j) => {
      const a = (2 * Math.PI * j) / (i ? 6 : 10),
        r = i ? 0.158 : 0.36;
      const y = s * 1.14 + r * Math.cos(a),
        h = z + r * Math.sin(a);
      return tube(p(4.907, y, h), p(4.933, y, h), 0.022, black);
    }),
  );
}
