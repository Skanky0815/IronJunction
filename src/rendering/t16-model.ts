import {
  alsaceCab,
  alsaceRoof,
  alsaceTank,
  alsacePipes,
  alsaceBrakes,
  alsaceFittings,
} from './t16el-details';
import { point as p, type Part } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { cityLayouts } from './t11-layout';
import { T11, t11Part } from './t11-spec';
import { t161Gear } from './t161-gear';
import { smokeboxDoor, smokeboxSaddle, steamDome } from './t161-boiler';
import { t11CabEnds, t11CabRoof } from './t11-cab-roof';
import { t11CabDoor } from './t11-cab-door';
import { windowPane } from './t14-cab';
import { t11Lamps, t11Lantern } from './t11-lamps';
import { erfurtBunker, erfurtCylinders } from './t16-details';
import { t11WaterNeck } from './t11-water-lid';
import { cityOffsets, citySand } from '../shared/t11-geometry';
import { lining } from './prussian-tank-lining';
import { panelContour } from './prussian-panel';
import { extrude } from './t11-tank-body';

const g = cityLayouts.t16;
const d = cityOffsets.t16;
const { green, greenLight, black, red, darkRed } = T11;
const rear = T11.cabRear - d.extension,
  front = -2.72;
const sides = [-1, 1];
const move = (q: Part, x: number, z = 0) => ({
  ...q,
  origin: p(q.origin.x + x, q.origin.y, q.origin.z + z),
});
function erfurtPart(q: Part): Part {
  return {
    ...q,
    base: q.id,
    parent: 't11',
    id: q.id.replace('t161:', 't11:erfurt:'),
  };
}
export function erfurtGear(rotation: number, moving: boolean, layout = g) {
  const brakes =
    !moving && layout === cityLayouts.t16el
      ? sides.map((s) => alsaceBrakes(s, layout.axles))
      : [];
  return [
    ...brakes,
    ...t161Gear(rotation, layout, moving, true)
      .filter((q) => q.id !== 't161:air-tank')
      .map(erfurtPart),
  ];
}
function board(s: number) {
  const y = s * 1.325;
  return t11Part('running-board:' + s, [
    box(-5.65, y - 0.045, 1.45, 7.89, 0.09, 0.11, red),
    box(2.24, y - 0.045, 1.4, 1.77, 0.09, 0.065, red),

    box(5.36, s * 0.79 - 0.05, 0.105, 0.09, 0.1, 0.84, red),
    ...g.axles.map((x) =>
      box(x - 0.23, s * 0.59 - 0.065, 0.48, 0.46, 0.13, 0.39, darkRed),
    ),
  ]);
}
export function erfurtFrame(
  beam: (s: number) => Part,
  steps: (s: number) => Part['shapes'],
) {
  return [
    t11Part('frame', [
      box(-5.68, -1.29, 0.85, 0.16, 2.58, 0.39, red),
      box(-5.6, -0.56, 0.64, 11.2, 1.12, 0.55, darkRed),
      box(-5.6, -0.58, 1.18, 9.59, 1.16, 0.27, darkRed),
      box(-5.65, -1.31, 1.475, 7.89, 2.62, 0.085, black),
      box(2.24, -1.29, 1.415, 1.73, 2.58, 0.05, black),
      box(3.97, -0.85, 1.18, 1.72, 1.7, 0.025, black),
      box(4.91, -1.29, 1.18, 0.78, 2.58, 0.025, black),
      box(-5.6, -1.16, 0.89, 0.96, 2.32, 0.585, red),
      box(front, -0.64, 1.56, 1.5, 1.28, 1.04, black),
      ...smokeboxSaddle(),
      box(4.08, -0.64, 1.205, 1.07, 1.28, 0.17, black),
    ]),
    ...sides.flatMap((s) => [
      move(beam(s), s * d.extension),
      move(t11Part('steps:' + s, steps(s)), -d.cab),
      board(s),
      erfurtCylinders(s),
    ]),
  ];
}
function cabSide(s: number) {
  const y = s * 1.235;
  const wall = (x: number, w: number, z: number, h: number) =>
    box(x, y - 0.035, z, w, 0.07, h, green);
  return t11Part('cab-side:' + s, [
    wall(rear, 0.26, 1.56, 2.09),
    wall(-3.855, 1.135, 1.56, 1.24),
    wall(-4.575, 1.855, 3.43, 0.22),
    ...[-3.855, -3.34, -2.84].map((x) => wall(x, 0.12, 2.8, 0.63)),
    ...windowPane(s, -3.735, 0.395, 0.63),
    ...windowPane(s, -3.22, 0.38, 0.63),
    ...lining(-3.79, -2.79, s * 1.276, 1.63, 2.72),
    ...[-4.59, -3.84].map((x) =>
      tube(p(x, s * 1.31, 1.57), p(x, s * 1.31, 2.86), 0.02, greenLight),
    ),
  ]);
}
function cab(el: boolean) {
  return [
    ...t11CabEnds(0.14).map((q, i) =>
      move(q, i ? front - T11.cabFront : -d.extension),
    ),
    ...sides.flatMap((s) => [
      el ? alsaceCab(s) : cabSide(s),
      move(t11CabDoor(s), -d.cab),
    ]),
    el
      ? alsaceRoof()
      : t11Part('cab-roof', [
          ...t11CabRoof(rear - 0.08, front + 0.12, 1.39, 3.65, 0.25),
          box(-3.82, -0.51, 3.85, 1.28, 1.02, 0.15, green),
          ...t11CabRoof(-3.88, -2.48, 0.58, 4, 0.052),
        ]),
    t11Part('cab-interior', [
      box(front - 0.44, -0.61, 1.56, 0.44, 1.22, 1.17, black),
    ]),
    erfurtBunker(rear),
  ];
}
function tank(s: number) {
  const y = s * 1.305,
    inside = s > 0 ? 0.79 : -1.3;
  return t11Part('water-tank:' + s, [
    box(front, inside, 1.56, 2.28, 0.51, 1.14, green),
    ...tankNose(inside),
    box(front, inside - 0.014, 2.67, 3.97, 0.538, 0.03, greenLight),
    ...lining(-2.64, -1.74, y, 1.64, 2.62),
    ...panelContour(
      [
        [-1.67, 1.64],
        [-0.51, 1.64],
        [-0.48, 1.85],
        [-0.36, 2.04],
        [-0.14, 2.1],
        [-0.14, 2.62],
        [-1.67, 2.62],
      ],
      y,
    ),
    ...lining(-0.07, 1.18, y, 2.1, 2.62),
    ...[-2.08, -1.05].map((x) =>
      tube(p(x, y, 2.13), p(x, s * 1.34, 2.13), 0.043, black),
    ),
  ]);
}
function frontEnd(el: boolean) {
  const at = (z: number) => p(el ? cityLayouts.t16el.chimney : g.chimney, 0, z);
  const axis = (x: number) => p(x, 0, g.boilerZ);
  return [
    t11Part('smokebox', [
      tube(axis(3.15), axis(5.196), 0.88, black),
      ...[3.15, 5.13].map((x) => tube(axis(x), axis(x + 0.066), 0.9, black)),
      ...(el
        ? []
        : [
            box(5.05, -0.1, 3.56, 0.23, 0.2, 0.055, black),
            ...t11Lantern(5.16, 0, 3.76),
          ]),
    ]),
    erfurtPart(smokeboxDoor()),
    t11Part('chimney', [
      tube(at(3.5), at(3.68), 0.3, black),
      tube(at(3.68), at(4.34), 0.235, black),
      tube(at(4.34), at(g.height), 0.26, black),
    ]),
  ];
}
function boiler(el: boolean) {
  const axis = (x: number) => p(x, 0, g.boilerZ);
  const { x, z } = citySand.t16;
  return [
    t11Part('boiler', [
      tube(axis(front - 0.05), axis(3.16), 0.805, green),
      ...[-1.64, -0.17, 1.09, 2.11].map((a) =>
        tube(axis(a), axis(a + 0.047), 0.822, greenLight),
      ),
      box(front, -0.57, 3.02, 0.88, 1.14, 0.52, green),
    ]),
    move(erfurtPart(steamDome()), el ? 0 : -0.99, el ? 0.13 : 0.035),
    t11Part('sand-box', [
      box(x - 0.3, -0.32, 3.39, 0.6, 0.64, z - 3.435, green),
    ]),
    el
      ? alsaceFittings()
      : t11Part('valves', [
          tube(p(-1.72, 0, 3.44), p(-1.72, 0, 3.8), 0.068, black),
          tube(p(1.78, 0, 3.42), p(1.78, 0, 3.78), 0.13, green),
          tube(p(1.78, 0, 3.78), p(1.78, 0, 3.99), 0.145, black),
        ]),
  ];
}
function pipes(s: number) {
  const y = s * 0.81;
  return t11Part('pipes:' + s, [
    tube(p(front, y, 3.04), p(4.99, y, 3.04), 0.021, green),
    ...[-2.2, -1.15, 0.44, 1.74, 2.85, 4.88].map((x) =>
      tube(p(x, s * 0.66, 3.04), p(x, y, 3.04), 0.027, black),
    ),
    tube(p(2.27, y, 1.48), p(2.27, y, 2.64), 0.113, black),
    tube(p(2.27, y, 2.1), p(2.27, y, 2.53), 0.153, green),
    tube(p(2.27, y, 2.57), p(2.72, y, 2.74), 0.045, black),
    tube(p(2.72, y, 2.74), p(3.94, y, 2.74), 0.045, black),
    tube(p(2.27, y, 1.73), p(3.95, y, 1.73), 0.038, black),
  ]);
}
export function erfurtBody(el = false) {
  return [
    ...cab(el),
    ...boiler(el),
    ...frontEnd(el),
    ...sides.flatMap((s) => [
      el ? alsaceTank(s) : tank(s),
      el ? alsacePipes(s) : pipes(s),
      move(t11WaterNeck(s), 0, d.water),
    ]),
    ...t11Lamps().map((q) =>
      move(q, q.id.startsWith('t11:lamp:-1:') ? -d.extension : d.extension),
    ),
  ];
}
function tankNose(inside: number) {
  const arc = Array.from({ length: 7 }, (_, i): [number, number] => {
    const a = (i * Math.PI) / 12;
    return [-0.08 - 0.36 * Math.cos(a), 1.66 + 0.36 * Math.sin(a)];
  });
  return [
    box(-0.44, inside, 2.02, 1.69, 0.51, 0.68, green),
    ...arc.slice(1).flatMap(([x, z], i) => {
      const [a, b] = arc[i];
      return extrude(
        [
          [a, b],
          [x, z],
          [x, 2.021],
          [a, 2.021],
        ],
        inside,
        0.51,
        green,
      );
    }),
  ];
}
