import { XVIIIH as g, xviiihOffset } from '../shared/xviiih-geometry';
import type { S36Unit } from '../shared/s36-geometry';
import { xviiihLamp, xviiihGear, xviiihAnchors } from './xviiih-gear';
import { point as p } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { part, sides, line } from './s36-gear';
import { lamp, signs } from './s36-model';
import { waterLid, type S36Motion } from './s36-service';
import { ladder, coal, tenderModel } from './p35n-model';
import { entryDoor } from './p35n-body';
import {
  cabSide,
  cabEnd,
  standingBoiler,
  apron,
  plumbing,
  bunkerSide,
} from './xviiih-details';
import { uprightRevolve, lengthRevolve } from './g3-shapes';
import { lining } from './itv-lining';
import { LOCO_PAINT as c, saxonSteel, bareSaxonSteel } from './loco-paint';
import { BAVARIAN_LOCO_PAINT as b } from './bavarian-loco-paint';
import { locoIdentity } from './loco-plates';
import type { Container } from './scene';
const { black, green, red } = c;
const z = 2.95,
  at = (x: number) => p(x, 0, z);
function boiler() {
  return part('boiler', [
    ...lengthRevolve(
      -0.84,
      0,
      z,
      [
        [0, 0.991],
        [1.87, 0.95],
        [3.1, 0.884],
        [7.61, 0.884],
      ],
      green,
    ),

    tube(at(6.77), at(9.01), 0.908, black),
    ...[2.29, 3.83, 5.47, 6.734, 8.94].map((x) =>
      tube(at(x), at(x + 0.042), x > 8 ? 0.927 : 0.899, black),
    ),
    ...chimneyAndDome(),
    ...sandDome(),
    tube(p(0.74, 0, 3.78), p(0.74, 0, 4.063), 0.226, green),
    ...sides.map((s) =>
      tube(p(0.74, s * 0.135, 4.06), p(0.74, s * 0.135, 4.14), 0.061, b.gold),
    ),
  ]);
}
function door() {
  const bolt = (i: number, x: number, r: number) =>
    p(x, r * Math.cos((i * Math.PI) / 7), z + r * Math.sin((i * Math.PI) / 7));
  return part('smokebox-door', [
    ...doorProfile(),
    ...Array.from({ length: 14 }, (_, i) =>
      tube(bolt(i, 9.055, 0.84), bolt(i, 9.164, 0.697), 0.024, black),
    ),
    tube(at(9.246), at(9.34), 0.086, black),
    tube(p(9.319, -0.233, z), p(9.319, 0.233, z), 0.023, b.iron),
    ...sides.map((s) =>
      tube(
        p(9.072, 0.79, z + s * 0.294),
        p(9.227, 0.24, z + s * 0.294),
        0.041,
        black,
      ),
    ),
  ]);
}
function walkway(s: number) {
  const side = (x: number, h: number) => p(x, s * 1.004, h);
  return part('deck:' + s, [
    box(-0.84, s * 1.125 - 0.268, 2.209, 9.84, 0.536, 0.076, black),
    box(-0.84, s * 1.405 - 0.012, 2.204, 9.84, 0.024, 0.081, red),
    ...apron(s),
    ...plumbing(s),
    ...sandPipes(s, side),
  ]);
}
function body(entry = 0) {
  return [
    boiler(),
    door(),
    part('cab-floor', [
      box(-3.33, -1.37, 1.515, 2.49, 2.74, 0.046, red),
      box(-3.32, -1.306, 1.561, 2.416, 2.612, 0.027, b.wood, 'cabWood'),
      box(-3.32, -1.319, 1.558, 0.074, 2.638, 0.032, green),
    ]),
    standingBoiler(),
    ...cabEnd(),
    ...pump(),
    ...sides.flatMap((s) => [
      walkway(s),
      cabSide(s),
      { ...entryDoor(s, entry), origin: p(-2.6, s * 1.33, 1.588) },
    ]),
  ];
}
function tender(m: S36Motion) {
  return [
    part('tender', [
      box(-10.357, -1.438, 1.27, 6.617, 2.876, 1.55, green),
      box(-10.399, -1.461, 1.211, 6.66, 2.922, 0.075, red),
      box(-10.357, -1.446, 2.82, 6.617, 2.892, 0.071, green),
      box(-3.74, -1.32, 1.482, 0.356, 2.64, 0.082, red),
      box(-3.74, -0.906, 1.56, 0.31, 1.812, 1.265, green),
      box(-3.74, -0.933, 2.825, 0.34, 1.866, 0.066, green),
      box(-8.57, -1.14, 2.89, 0.064, 2.28, 0.69, green),
      box(-3.805, -1.14, 2.89, 0.065, 2.28, 0.405, green),
    ]),
    part('bunker', coal(m.fill, -0.43), p(-0.61, 0, 0.115)),
    ...sides.flatMap((s) => [
      ...tenderSide(s),
      ...waterLid(s, green, m.water, g.waterHinge(s)),
      lamp(-1, s, black, xviiihLamp(-1, s)),
    ]),
  ];
}
const place = tenderModel({
  id: 'xviiih',
  offset: xviiihOffset,
  anchors: xviiihAnchors,
  gear: xviiihGear,
  body,
  frontLamp: (s) => lamp(1, s, black, xviiihLamp(1, s)),
  tender,
  sandHinge: g.sandHinge,
  doorHinge: g.doorHinge,
  handle: p(9.319, -0.233, z),
});
export function placedXviiih(...args: Parameters<typeof place>) {
  return place(...args).map((q) => ({
    ...q,
    shapes: q.shapes.map((shape) => {
      if (shape.color === b.green || shape.color === green)
        return { ...shape, color: green, material: 'locomotivePaint' as const };
      if (shape.color === b.steel) return { ...shape, color: saxonSteel };
      return bareSaxonSteel(shape);
    }),
  }));
}
export function xviiihPlates(number = g.serial) {
  return [
    ['K.Sächs.Sts.E.B.', -7.05, 1.455, 2.08, 2.14, 0.214],
    [g.short, -1.72, 1.362, 2.246, 0.701, 0.143],
    [locoIdentity(number).serial, 8.073, 0.98, 3.18, 0.485, 0.207],
  ] as const;
}
export function xviiihSigns(
  obj: Container,
  angle: number,
  side: boolean,
  unit?: S36Unit,
  number?: string,
) {
  signs(obj, angle, side, unit, xviiihPlates(number), g);
}
function chimneyAndDome() {
  return [
    ...uprightRevolve(
      8.38,
      0,
      [
        [3.804, 0.425],
        [3.93, 0.305],
        [4.015, 0.263],
        [4.472, 0.28],
        [4.49, 0.327],
        [4.55, 0.327],
      ],
      black,
    ),
    ...uprightRevolve(
      3.05,
      0,
      [
        [3.729, 0.56],
        [3.905, 0.467],
        [4.205, 0.467],
        [4.279, 0.438],
        [4.334, 0.33],
        [4.365, 0.143],
      ],
      green,
    ),
  ];
}
function doorProfile() {
  return [
    ...lengthRevolve(
      9.01,
      0,
      z,
      [
        [0, 0.907],
        [0.044, 0.907],
        [0.053, 0.802],
        [0.123, 0.745],
        [0.216, 0.36],
        [0.243, 0.07],
      ],
      black,
    ),
  ];
}
function sandPipes(
  s: number,
  side: (x: number, h: number) => ReturnType<typeof p>,
) {
  return [
    ...sides.flatMap((k) =>
      line(
        [
          p(5.86, s * 0.49, 4.04),
          side(5.86 + k * 0.23, 3.39),
          side(5.86 + k * 0.63, 2.26),
        ],
        black,
        0.023,
      ),
    ),
    ...sides.map((k) =>
      tube(
        side(5.86 + k * 0.63, 2.22),
        p(5.7 + k * 1.025, s * 0.711, 0.145),
        0.024,
        red,
      ),
    ),
  ];
}
function pump() {
  return [
    part('air-pump', [
      tube(p(4.12, 1.132, 2.285), p(4.12, 1.132, 2.991), 0.148, black),
      ...[2.31, 2.44, 2.71, 2.936].map((h) =>
        tube(p(4.12, 1.132, h), p(4.12, 1.132, h + 0.054), 0.181, black),
      ),
    ]),
  ];
}
function tenderSide(s: number) {
  return [
    part('tender-side:' + s, [
      ...bunkerSide(s),
      box(-10.39, s * 1.461 - 0.034, 2.847, 6.664, 0.068, 0.052, green),
      box(-3.74, s * 1.161 - 0.132, 1.193, 0.33, 0.264, 0.14, c.red),
      ...lining(s, -10.317, 6.537, 1.326, 1.481, 1.444),
      ...ladder(s, g.rearStep.x),
      tube(p(-3.8, s * 1.48, 1.295), p(-3.8, s * 1.48, 2.933), 0.027, black),
    ]),
  ];
}

function sandDome() {
  return [
    ...uprightRevolve(
      5.86,
      0,
      [
        [3.71, 0.56],
        [4.09, 0.51],
        [4.178, 0.444],
        [4.245, 0.32],
        [4.276, 0.216],
      ],
      green,
    ),
  ];
}
