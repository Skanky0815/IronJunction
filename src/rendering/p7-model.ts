import { P7 as g, S4 } from '../shared/s3-geometry';
import type { G3Motion } from './g3-motion';
import type { G3Variant } from './g3-model';
import { G3 as c, g3Part } from './g3-spec';
import { axles } from './g3-wheels';
import { sidePrism, uprightRevolve } from './g3-shapes';
import { smokeboxFittings } from './g3-smokebox';
import { point as p } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { cylinder, frameEnds, line } from './s3-frame';
import { cab, lids } from './s3-body';
import { chimney, dome, s3Pump } from './s3-domes';
import { wheels } from './s3-motion';
import { erfurtTender } from './s4-tender';
import { frankfurtTender, pilot, runningBoard, cabSide } from './p7-details';
import { boilerRing } from './boiler-ring';

const sides = [-1, 1];
export function p7Parts(variant: G3Variant, m: G3Motion, moving: boolean) {
  const bare = variant === 'chassis';
  const parts = wheels(m.rotation, moving, g);
  if (!moving) {
    parts.push(
      frame(),
      ...sides.map((s) => ({
        ...cylinder(s, true, false, false),
        origin: p(g.cylinder.x - 5.6, 0, g.radius - 0.99),
      })),
      ...frameEnds('p7', g.front, g.rear),
      ...tender(bare),
    );
    if (!bare)
      parts.push(
        ...cab(true).filter((part) => !part.id.startsWith('g3:cab-wall:')),
        ...sides.map(cabSide),
        boiler(),
        ...sides.map(pipes),
        { ...s3Pump(), origin: p(-0.2, 0, 0.2) },
        ...smokeboxFittings().map((part) => ({
          ...part,
          origin: p(0.61, 0, 0.58),
        })),
      );
  }
  if (!bare) parts.push(...lids(m.sand, m.water, 'p7'));
  return parts;
}
function frame() {
  return g3Part('frame', [
    ...axles(g.drivers, g.radius),
    ...axles(g.leading, 0.5, 1.15),
    box(-2.11, -0.145, 0.92, 0.35, 0.29, 0.12, c.black),
    box(-2.08, -0.62, 1.04, 1.32, 1.24, 0.095, c.red),
    box(5.06, -0.56, 0.57, 2.77, 1.12, 0.32, c.darkRed),
    box(5.75, -0.61, 1.36, 1.28, 1.22, 0.77, c.black),
    ...sidePrism(
      [
        [6.97, 1.08],
        [6.97, 1.448],
        [7.06, 1.448],
        [7.51, 1.168],
        [g.front, 1.17],
        [g.front, 1.08],
      ],
      -1.31,
      1.31,
      c.black,
    ),
    box(4.98, -0.56, 1.395, 1.03, 1.12, 0.07, c.black),
    ...sides.flatMap(frameSide),
  ]);
}
function frameSide(s: number) {
  const y = s * 0.55;
  return [
    box(-2.04, y - 0.05, 0.72, 7.07, 0.1, 0.405, c.red),
    box(-0.94, y - 0.05, 1.125, 5.97, 0.1, 0.27, c.red),
    box(5.03, y - 0.05, 0.9, g.front - 5.03, 0.1, 0.17, c.red),
    box(5.03, y - 0.05, 1.07, 2.13, 0.1, 0.31, c.red),
    tube(p(-1.21, s * 0.63, 0.41), p(4.14, s * 0.63, 0.41), 0.025, c.red),
    ...g.drivers.flatMap((x) => wheelCase(x, s)),
    ...pilot(s),
    ...runningBoard(s),
  ];
}
function wheelCase(x: number, s: number) {
  const arc = Array.from({ length: 13 }, (_, i): [number, number] => {
    const a = (i - 6) * 0.154;
    return [x + 0.968 * Math.sin(a), g.radius + 0.968 * Math.cos(a)];
  });
  const trim = arc.map(([u, z]) => [
    x + (u - x) * 0.84,
    1.47 + (z - 1.47) * 0.73,
  ]);
  return [
    ...sidePrism(arc, s > 0 ? 0.66 : -0.93, s > 0 ? 0.93 : -0.66, c.green),
    ...line(trim, s * 0.935, c.black, 0.021),
    ...line(trim, s * 0.954, c.lining, 0.008),
    box(x - 0.96, s * 0.785 - 0.05, 0.65, 0.085, 0.1, 0.4, c.red),
    tube(p(x - 0.93, s * 0.79, 0.67), p(x - 0.8, s * 0.79, 0.4), 0.032, c.red),
    ...[0.29, 0.34, 0.39].map((z, i) =>
      box(
        x - 0.35 + 0.04 * i,
        s * 0.61 - 0.05,
        z,
        0.7 - 0.08 * i,
        0.1,
        0.045,
        c.red,
      ),
    ),
    box(x - 0.06, s * 0.61 - 0.06, 0.27, 0.12, 0.12, 0.59, c.darkRed),
  ];
}
function boiler() {
  const at = (x: number) => p(x, 0, 2.46);
  return g3Part('boiler', [
    tube(at(-0.34), at(5.79), 0.711, c.green),
    tube(at(5.79), at(7.11), 0.727, c.black),
    box(-0.32, -0.644, 1.46, 1.56, 1.288, 0.98, c.green),
    ...[0.62, 1.92, 3.21, 4.52, 5.78, 7.06].map((x) =>
      boilerRing(x, { boilerZ: 2.46, boilerRadius: x >= 5.78 ? 0.727 : 0.711 }),
    ),
    ...chimney(g.chimney.x),
    ...dome(3.84),
    box(g.sand.x - 0.31, -0.32, 3.04, 0.62, 0.64, 0.395, c.green),
    tube(p(0.04, 0, 3.09), p(0.04, 0, 3.32), 0.16, c.green),
    ...[-0.12, 0.12].map((y) =>
      tube(p(0.04, y, 3.3), p(0.04, y, 3.57), 0.045, c.brass),
    ),
    tube(p(0.04, -0.16, 3.55), p(0.04, 0.16, 3.55), 0.035, c.black),
    ...topDetails(),
  ]);
}
function topDetails() {
  return [
    ...uprightRevolve(
      3.84,
      0,
      [
        [3.97, 0.044],
        [4.05, 0.036],
        [4.06, 0.058],
      ],
      c.brass,
    ),
    ...sides.map((s) =>
      tube(p(-0.15, s * 0.17, 3.11), p(-0.15, s * 0.17, 3.89), 0.035, c.black),
    ),
  ];
}
function pipes(s: number) {
  const y = s * 0.754;
  return g3Part('pipes:' + s, [
    tube(p(-0.32, s * 0.8, 2.81), p(5.31, s * 0.8, 2.81), 0.023, c.greenLight),
    tube(p(5.79, y, 2.94), p(7.01, y, 2.94), 0.022, c.black),
    ...[0.14, 1.47, 2.78, 4.01, 5.21, 5.94, 6.94].map((x) =>
      tube(
        p(x, s * 0.46, x > 5.7 ? 2.94 : 2.81),
        p(x, x > 5.7 ? y : s * 0.8, x > 5.7 ? 2.94 : 2.81),
        0.023,
        c.green,
      ),
    ),
    ...steamPipe(s),
    ...line(
      [
        [-0.32, 2.14],
        [0.12, 2.14],
        [0.4, 1.99],
        [4.61, 1.99],
      ],
      s * 0.875,
      c.greenLight,
      0.021,
    ),
    tube(p(4.61, s * 0.875, 1.99), p(4.61, s * 0.48, 1.99), 0.022, c.green),
    ...smokeCover(s),
    ...sandPipe(y),
  ]);
}
function sandPipe(y: number) {
  const s = Math.sign(y);
  return [
    tube(p(g.sand.x, 0.3 * s, 3.24), p(2.51, y, 2.87), 0.025, c.green),
    tube(p(2.51, y, 2.87), p(2.51, y, 1.47), 0.025, c.green),
    tube(p(2.51, y, 1.47), p(2.48, y, 0.32), 0.025, c.red),
  ];
}
function tender(bare: boolean) {
  return erfurtTender(bare, S4, frankfurtTender, c.red).map((part) =>
    part.id === 'g3:tender-water-neck'
      ? { ...part, origin: p(-0.96, 0, g.water.z - S4.water.z) }
      : part,
  );
}
function smokeCover(s: number) {
  return [
    ...sidePrism(
      [
        [5.89, 1.47],
        [5.89, 2.4],
        [6.98, 2.4],
        [6.98, 1.47],
      ],
      s > 0 ? 0.57 : -0.81,
      s > 0 ? 0.81 : -0.57,
      c.black,
    ),
  ];
}
function steamPipe(s: number) {
  const radius = 0.065;
  const r = 0.711 + radius + 0.006;
  const path = [
    p(4.14, s * 0.12, 3.25),
    p(4.29, s * 0.18, 3.23),
    ...Array.from({ length: 7 }, (_, i) => {
      const angle = 0.36 + (i * (Math.PI / 2 - 0.36)) / 6;
      return p(4.36, s * r * Math.sin(angle), 2.46 + r * Math.cos(angle));
    }),
    p(4.36, s * r, 1.94),
    p(4.43, s * 0.845, 1.78),
    p(4.61, s * 1.05, 1.47),
  ];
  return [
    ...path.slice(1).map((end, i) => tube(path[i], end, radius, c.green)),
    tube(path[path.length - 1], p(4.65, s * 1.12, 1.31), radius, c.black),
    ...feedPipe(s),
  ];
}
function feedPipe(s: number) {
  return [
    ...line(
      [
        [-0.32, 3.07],
        [0.82, 3.07],
        [1.02, 2.98],
        [1.19, 2.61],
        [1.32, 2.46],
        [1.52, 2.4],
        [2.99, 2.34],
      ],
      s * 0.72,
      c.greenLight,
      0.033,
    ),
    tube(p(2.99, 0.48 * s, 2.34), p(2.99, 0.79 * s, 2.34), 0.074, c.black),
  ];
}
