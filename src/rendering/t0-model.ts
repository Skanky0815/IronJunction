import { flatRod } from './flat-rod';
import { lamp, omnibusAnchors } from './t0-anchors';
import type { T11Motion } from './t11-motion';
import { sandHopper, omnibusHatches } from './t0-sand';
import { panelFrame } from './prussian-panel';
import { point as p, type Part } from './modular/assembly';
import { box, tube, surface } from './platform-primitives';
import { T11 as c, t11Part } from './t11-spec';
import { t11Wheel } from './t11-wheel';
import { t11Phase } from './t11-kinematics';
import { t11Lantern } from './t11-lamps';
import { t11CabRoof } from './t11-cab-roof';
import { t11OvalWindow } from './t11-oval-window';
import { extrude } from './t11-tank-body';
import { bufferBeam } from './t11-frame';
import { cityLayouts } from './t11-layout';

const sides = [-1, 1];
const { green, greenLight, black, red, darkRed, brass, motion } = c;
const g = cityLayouts.t0;
const rear = g.axles[0],
  front = g.leadingAxle,
  r = g.radius;

export function omnibusParts(
  rotation: number,
  chassis: boolean,
  state: T11Motion,
): Part[] {
  return [
    { id: 't11', origin: p(), shapes: [], anchors: omnibusAnchors() },
    frame(),
    ...sides.flatMap(endParts),
    ...sides.map(cylinder),
    ...omnibusGear(rotation, false),
    ...(chassis
      ? []
      : [
          ...cab(),
          ...boiler(),
          ...sides.map(tank),
          ...sides.map(sandHopper),
          ...omnibusHatches(state),
        ]),
  ];
}
function endParts(end: number) {
  return [
    { ...bufferBeam(end), origin: p(end * 2.55) },
    ...sides.map((s) => {
      const { x, y, z } = lamp(end, s);
      return t11Part('lamp:' + end + ':' + s, [
        box(x - 0.075, y - 0.065, 1.2, 0.15, 0.13, 0.09, black),
        ...(end < 0
          ? [box(x - 0.1, y - 0.09, 1.17, 0.43, 0.18, 0.04, black)]
          : []),
        ...t11Lantern(x, y, z, end),
      ]);
    }),
  ];
}
function frameSide(s: number) {
  const y = s * 0.536;
  return [
    box(-2.51, y - 0.056, 0.46, 5.02, 0.112, 0.69, red),
    box(-1.62, y - 0.071, 0.4, 3.2, 0.142, 0.065, darkRed),
    ...[rear, front].flatMap((x) => [
      box(x - 0.165, y - 0.085, 0.385, 0.33, 0.17, 0.42, darkRed),
      box(x - 0.36, y - 0.103, 0.88, 0.72, 0.206, 0.07, darkRed),
      tube(
        p(x + 0.43, s * 0.66, 1.02),
        p(x + 0.59, s * 0.81, 0.48),
        0.035,
        red,
      ),
    ]),
    ...[-2.23, -1.84].map((x) =>
      tube(p(x, s * 1.26, 1.17), p(x, s * 1.36, 0.41), 0.024, red),
    ),
    ...[0.41, 0.78].map((z) =>
      box(-2.26, s * 1.34 - 0.11, z, 0.45, 0.22, 0.04, black),
    ),
    tube(p(2.42, s * 0.72, 0.94), p(2.42, s * 0.72, 0.11), 0.033, black),
  ];
}
function cylinder(s: number) {
  const y = s * 1.04,
    h = s < 0 ? 0.272 : 0.19;
  return t11Part('cylinder:' + s, [
    box(0.54, s * 0.81 - 0.21, 0.55, 0.49, 0.42, 0.6, red),
    tube(p(0.52, y, 0.602), p(1.035, y, 0.602), h, green),
    box(0.54, y - h, 0.61, 0.475, 2 * h, 0.28, green),
    ...[0.49, 1.01].map((x) =>
      tube(p(x, y, 0.602), p(x + 0.05, y, 0.602), h + 0.013, black),
    ),
    ...[0.49, 0.714].map((z) =>
      box(-0.48, y - 0.042, z, 1, 0.084, 0.04, motion),
    ),
    tube(p(-0.46, y, 0.48), p(-0.46, y, 1.15), 0.041, red),
    box(0.57, y - 0.14, 0.89, 0.43, 0.28, 0.052, black),
  ]);
}
export function omnibusGear(angle: number, moving: boolean) {
  return sides.flatMap((s) => [
    ...t11Wheel(rear, r, s, true, angle, !moving, true),
    ...t11Wheel(front, r, s, false, angle, !moving),
    rods(s, angle),
  ]);
}
function rods(s: number, angle: number) {
  const a = t11Phase(s, angle),
    y = s * 1.04;
  const pin = p(rear + 0.21 * Math.cos(a), y, r + 0.21 * Math.sin(a));
  const x = pin.x + Math.sqrt(1.48 ** 2 - (pin.z - 0.602) ** 2);
  const head = p(x, y, 0.602),
    link = p(-0.48 + 0.071 * Math.sin(a), s * 1.112, 0.805);
  return t11Part('connecting-rod:' + s, [
    tube(p(pin.x, s * 0.79, pin.z), p(pin.x, s * 1.12, pin.z), 0.075, motion),
    flatRod(pin, head, 0.049, motion),
    box(x - 0.08, y - 0.067, 0.532, 0.16, 0.134, 0.14, motion),
    tube(head, p(0.55, y, 0.602), 0.032, c.steel),
    flatRod(p(-0.46, s * 1.112, 0.47), link, 0.027, motion),
    flatRod(link, p(0.57, s * 1.112, 0.847), 0.02, motion),
    flatRod(link, p(pin.x, s * 1.112, pin.z), 0.023, motion),
  ]);
}
function cab() {
  return [
    t11Part('cab-roof', [
      ...t11CabRoof(-2.84, -0.99, 1.285, 3.19, 0.137),
      tube(p(-1.33, 0, 3.29), p(-1.33, 0, 3.52), 0.036, brass),
      tube(p(-1.42, 0, 3.505), p(-1.24, 0, 3.505), 0.028, brass),
    ]),
    ...sides.map((s) => t11Part('cab-side:' + s, sideWall(s))),
    ...[-2.72, -1.09].map((x, i) => t11Part('cab-wall:' + i, endWall(x, i))),
    t11Part('cab-floor', [
      box(-2.56, -1.16, 1.205, 1.48, 2.32, 0.036, 0x493729),
      box(-1.39, -0.48, 1.24, 0.43, 0.96, 0.96, black),
    ]),
  ];
}
function sideWall(s: number) {
  const y = s * 1.16;
  return [
    ...sideOpening(y),
    ...panelFrame(-2.33, -1.76, s * 1.206, 1.29, 2.075),
    ...[-2.41, -1.68].map((x) =>
      tube(p(x, s * 1.215, 1.235), p(x, s * 1.215, 2.19), 0.021, black),
    ),
    box(-2.44, s * 1.21 - 0.02, 2.151, 0.79, 0.04, 0.039, greenLight),
    tube(
      p(-1.56, s * 1.215, 2.66),
      p(-1.15, s * 1.215, 2.66),
      0.024,
      greenLight,
    ),
  ];
}
function endWall(x: number, i: number) {
  return [
    ...lowerWall(x, i),
    ...[-0.74, 0, 0.74].flatMap((y) => t11OvalWindow(x, y, 2.68)),
    ...sides.flatMap((s) => [
      box(x - 0.035, s * 0.37 - 0.082, 2.32, 0.07, 0.164, 0.72, green),
      box(x - 0.035, s * 1.074 - 0.046, 2.32, 0.07, 0.092, 0.72, green),
    ]),
    box(x - 0.035, -1.12, 3.04, 0.07, 2.24, 0.16, green),
    surface(
      Array.from({ length: 13 }, (_, j) => {
        const y = (j - 6) * 0.19;
        return p(x, y, 3.18 + 0.137 * (1 - (y / 1.14) ** 2));
      }),
      green,
    ),
  ];
}
function tank(s: number) {
  const y = s * 0.899;
  return t11Part('tank:' + s, [
    box(-1.08, y - 0.3, 1.205, 0.77, 0.6, 1.036, green),
    box(-1.08, y - 0.316, 2.241, 0.8, 0.632, 0.039, black),
    ...(s > 0
      ? [tube(p(-0.51, 0.91, 2.28), p(-0.51, 0.91, 2.282), 0.138, black)]
      : [box(-1.02, -1.14, 2.28, 0.6, 0.48, 0.039, 0x1c1917, 'coal')]),
    ...panelFrame(-1.59, -0.39, s * 1.206, 1.29, 2.115),
  ]);
}
function boiler() {
  const at = (x: number) => p(x, 0, 1.884);
  return [
    t11Part('boiler', [
      tube(at(-1.14), at(1.264), 0.454, green),
      ...[-0.16, 0.63, 1.24].map((x) =>
        tube(at(x), at(x + 0.033), 0.467, black),
      ),
      box(-1.1, -0.43, 1.2, 0.69, 0.86, 0.54, green),
      ...sides.flatMap(pipes),
      tube(p(0.68, 0, 2.3), p(0.68, 0, 2.611), 0.145, green),
      tube(p(0.68, 0, 2.61), p(0.68, 0, 2.74), 0.036, brass),
      tube(p(-1.09, 0, 2.506), p(1.66, 0, 2.385), 0.022, greenLight),
    ]),
    t11Part('smokebox', [
      tube(at(1.259), at(1.972), 0.464, black),
      box(1.26, -0.459, 1.205, 0.718, 0.918, 0.68, black),
      tube(at(1.96), at(2.03), 0.36, black),
      tube(at(2.03), at(2.063), 0.317, black),
      tube(at(2.06), at(2.146), 0.068, brass),
      tube(p(2.146, 0, 1.74), p(2.146, 0, 1.89), 0.021, brass),
    ]),
    chimney(),
  ];
}
function pipes(s: number) {
  const y = s * 0.916;
  return [
    box(0.55, y - 0.158, 1.205, 0.418, 0.316, 0.48, green),
    tube(p(0.76, y, 1.67), p(0.86, s * 0.731, 2.13), 0.082, green),
    tube(p(0.86, s * 0.731, 2.13), p(1.19, s * 0.297, 2.197), 0.082, green),
  ];
}
function chimney() {
  const q = (i: number, z: number, radius: number) =>
    p(
      g.chimney + radius * Math.cos((i * Math.PI) / 10),
      radius * Math.sin((i * Math.PI) / 10),
      z,
    );
  return t11Part('chimney', [
    tube(p(g.chimney, 0, 2.286), p(g.chimney, 0, 2.48), 0.149, black),
    ...Array.from({ length: 20 }, (_, i) =>
      surface(
        [
          q(i, 2.48, 0.126),
          q(i + 1, 2.48, 0.126),
          q(i + 1, g.height, 0.192),
          q(i, g.height, 0.192),
        ],
        black,
      ),
    ),
    tube(
      p(g.chimney, 0, g.height - 0.039),
      p(g.chimney, 0, g.height),
      0.205,
      black,
    ),
  ]);
}

function sideOpening(y: number) {
  return [
    ...extrude(
      [
        [-2.56, 1.205],
        [-1.03, 1.205],
        [-1.03, 2.19],
        [-2.75, 2.19],
      ],
      y - 0.04,
      0.08,
      green,
    ),
    box(-2.75, y - 0.04, 2.19, 0.299, 0.08, 1.01, green),
    box(-1.63, y - 0.04, 2.19, 0.6, 0.08, 1.01, green),
    box(-2.451, y - 0.04, 3.015, 0.821, 0.08, 0.185, green),
    ...arch(y),
  ];
}
function arch(y: number) {
  return [-2.451, -1.63].flatMap((x, i) => {
    const d = i ? -1 : 1;
    return extrude(
      [
        [x, 2.813],
        [x + 0.024 * d, 2.906],
        [x + 0.088 * d, 2.984],
        [x + 0.19 * d, 3.015],
        [x, 3.015],
      ],
      y - 0.04,
      0.08,
      green,
    );
  });
}

function lowerWall(x: number, i: number) {
  return [
    ...(i
      ? [box(x - 0.035, -1.12, 1.205, 0.07, 2.24, 1.115, green)]
      : [
          surface(
            [
              p(-2.56, -1.12, 1.205),
              p(-2.56, 1.12, 1.205),
              p(x, 1.12, 2.19),
              p(x, -1.12, 2.19),
            ],
            green,
          ),
          box(x - 0.035, -1.12, 2.19, 0.07, 2.24, 0.13, green),
        ]),
  ];
}

function frame() {
  return t11Part('frame', [
    {
      ...box(-2.61, -1.23, 1.15, 5.22, 2.46, 0.055, red),
      faceStyles: { zMax: { color: black, material: 'locomotivePaint' } },
    },
    box(-2.63, -1.29, 0.9, 0.16, 2.58, 0.28, red),
    ...sides.flatMap(frameSide),
    ...[rear, front].map((x) =>
      tube(p(x, -0.84, r), p(x, 0.84, r), 0.076, darkRed),
    ),
  ]);
}
