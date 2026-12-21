import {
  CAB_INSIDE,
  CAB_FLOOR,
  paintedInside,
  fireboxBackhead,
} from './cab-interior';
import { point as p } from './modular/assembly';
import { box, tube, surface } from './platform-primitives';
import { T11 as c } from './t11-spec';
import { part, sides, line, lining } from './t18-gear';
import { t11OvalWindow } from './t11-oval-window';
import { CAB_GLASS_ALPHA } from './p8-cab-front';

const rear = -5.66,
  front = -2.38;
const { green, black } = c;
function sidePanels(s: number) {
  const y = s * 1.45;
  const slab = (x: number, w: number, z: number, h: number) =>
    box(x, y - 0.035, z, w, 0.07, h, green);
  return [
    slab(rear, 1.24, 2.68, 0.78),
    slab(-3.71, 0.087, 2.68, 0.78),
    slab(-3.1, 0.09, 2.68, 0.78),
    slab(-2.51, 0.13, 2.68, 0.78),
    slab(-3.7, 1.32, 2.68, 0.125),
    slab(-3.04, 0.55, 2.8, 0.12),
    slab(-3.04, 0.55, 3.32, 0.14),
    slab(-4.42, 2.04, 3.409, 0.051),
    box(-3.71, y - 0.038, 1.58, 1.33, 0.076, 1.1, green),
    box(-4.42, s * 1.425 - 0.065, 1.58, 0.71, 0.13, 1.1, green),
  ];
}
function wall(s: number) {
  const y = s * 1.45;
  return part('cab-wall:' + s, [
    ...paintedInside(sidePanels(s), s > 0 ? 'yMin' : 'yMax'),
    ...entrance(s),
    {
      ...box(-3.015, y - 0.035, 2.92, 0.52, 0.07, 0.4, c.glass),
      alpha: CAB_GLASS_ALPHA,
    },
    ...lining(-3.61, -2.48, s * 1.495, 1.71, 2.61),
    ...[-4.4, -3.73].map((x) =>
      tube(p(x, s * 1.5, 1.58), p(x, s * 1.5, 2.76), 0.023, green),
    ),
    tube(p(-3.69, s * 1.5, 2.77), p(-2.38, s * 1.5, 2.77), 0.022, green),
  ]);
}
function face(x: number) {
  const panels = [
    box(x - 0.035, -0.712, 2.68, 0.07, 1.424, 0.78, green),
    ...sides.flatMap((s) => [
      box(x - 0.035, s * 1.376 - 0.088, 2.68, 0.07, 0.176, 0.78, green),
      box(x - 0.035, s - 0.288, 2.68, 0.07, 0.576, 0.035, green),
      box(x - 0.035, s - 0.288, 3.435, 0.07, 0.576, 0.025, green),
    ]),
  ];
  const inside = x === rear ? 1 : -1;
  return part('cab-end:' + x, [
    ...paintedInside(panels, inside > 0 ? 'xMax' : 'xMin'),
    ...sides.flatMap((s) =>
      t11OvalWindow(x, s, 3.075).map((q) =>
        q.kind === 'surface' &&
        q.color === green &&
        q.points.every((v) => (v.x - x) * inside > 0)
          ? { ...q, color: CAB_INSIDE }
          : q,
      ),
    ),
    surface(arch(x + inside * 0.004), CAB_INSIDE),
    surface([p(x, -1.47, 3.46), ...arch(x), p(x, 1.47, 3.46)], green),
  ]);
}
function arch(x: number) {
  return Array.from({ length: 25 }, (_, i) => {
    const a = (i - 12) * 0.071;
    return p(x, 2 * Math.sin(a), 2.125 + 2 * Math.cos(a));
  });
}
function roof() {
  const a = arch(rear - 0.055),
    b = arch(front + 0.055);
  return part('roof', [
    ...a.slice(1).map((v, i) => surface([a[i], b[i], b[i + 1], v], black)),
    ...sides.map((s) =>
      tube(
        p(rear - 0.06, s * 1.5, 3.44),
        p(front + 0.06, s * 1.5, 3.44),
        0.032,
        black,
      ),
    ),
    ...[-5.7, -4.55, -3.45, -2.33].flatMap((x) => line(arch(x), black, 0.014)),
    tube(p(-4, 0, 4.11), p(-4, 0, 4.145), 0.09, black),
  ]);
}
function tank(s: number) {
  const y = s * 1.12;
  return [
    part('tank:' + s, [
      box(front, y - 0.36, 1.58, 4.31, 0.72, 1.05, green),
      box(front, y - 0.377, 2.63, 4.33, 0.754, 0.05, green),
      ...lining(-2.26, 1.8, s * 1.49, 1.71, 2.51),
      ...[-2.2, -1.6, -0.98, -0.36, 0.26, 0.88, 1.5].map((x) =>
        tube(p(x, y, 2.67), p(x, y, 2.748), 0.017, green),
      ),
      tube(p(-2.37, y, 2.75), p(1.84, y, 2.75), 0.017, green),
    ]),
    part('water-neck:' + s, [
      box(-0.13, y - 0.23, 2.68, 1, 0.46, 0.11, green),
      box(-0.1, y - 0.2, 2.79, 0.94, 0.4, 0.002, black),
    ]),
  ];
}
function bunker() {
  return [
    part('bunker', [
      ...paintedInside(
        [box(-6.85, -1.48, 1.58, 2.43, 2.96, 1.1, green)],
        'xMax',
      ),
      tube(p(-6.86, -1, 1.96), p(-6.86, 1, 1.96), 0.206, black),
      ...sides.flatMap((s) => [
        ...lining(-6.74, -4.56, s * 1.493, 1.7, 2.56),
        ...line(
          [
            p(-6.82, s * 1.42, 2.68),
            p(-6.82, s * 1.42, 2.86),
            p(rear, s * 1.42, 2.86),
          ],
          black,
        ),
        ...[1.92, 2.28].map((z, i) =>
          box(-6.49 - i * 0.23, s * 1.5 - 0.05, z, 0.25, 0.1, 0.041, black),
        ),
      ]),
    ]),
    coalLid(),
  ];
}
export function cab() {
  return [
    ...sides.flatMap(tank),
    ...bunker(),
    roof(),
    face(rear),
    face(front),
    ...sides.map(wall),
    interior(),
  ];
}
function interior() {
  return part('floor', [
    box(-4.42, -1.42, 1.58, 2.04, 2.84, 0.095, black),
    box(-4.42, -1.41, 1.675, 2.04, 2.82, 0.035, CAB_FLOOR, 'platformWood'),
    ...paintedInside(
      [box(front - 0.035, -1.415, 1.71, 0.07, 2.83, 0.97, green)],
      'xMin',
    ),
    fireboxBackhead({
      x: -3.145,
      half: 0.75,
      bottom: 1.71,
      shoulder: 2.7,
      top: 3.49,
    }),
    box(-3.19, -0.27, 1.88, 0.05, 0.54, 0.39, black),
    box(-3.14, -0.74, 1.7, 0.78, 1.48, 1.21, black),
    ...sides.map((s) =>
      box(-4.44, s * 1.36 - 0.04, 1.71, 0.08, 0.08, 0.95, green),
    ),
  ]);
}

function coalLid() {
  return part('coal-rim', [
    box(-7.02, -1.51, 2.68, 1.36, 3.02, 0.04, black),
    box(-6.82, -1.34, 2.72, 1.03, 2.68, 0.003, 0x151514),
    ...sides.map((s) =>
      tube(p(-6.85, s * 1.33, 2.44), p(-6.99, s * 1.33, 2.69), 0.032, black),
    ),
  ]);
}

function entrance(s: number) {
  return [-4.42, -3.71].map((x, i) => {
    const sign = i ? -1 : 1;
    return surface(
      [
        p(x, s * 1.483, 3.415),
        ...Array.from({ length: 7 }, (_, j) => {
          const a = (j * Math.PI) / 12;
          return p(
            x + sign * 0.16 * (1 - Math.cos(a)),
            s * 1.483,
            3.25 + 0.16 * Math.sin(a),
          );
        }),
      ],
      green,
    );
  });
}
