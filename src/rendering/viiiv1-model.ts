import { VIIIV1 as g } from '../shared/s3-geometry';
import { G3 as c, g3Part } from './g3-spec';
import { point as p, type Part } from './modular/assembly';
import { box, tube, surface } from './platform-primitives';
import { axles } from './g3-wheels';
import { wheels } from './s3-motion';
import { frame, line } from './s3-frame';
import { axleBox, steps, rearFittings, waterNeck } from './s3-tender';
import { engine, lids } from './s3-body';
import type { G3Motion } from './g3-motion';
import type { G3Variant } from './g3-model';
import { bareSaxonSteel } from './loco-paint';
import { lining, paintedBorder } from './itv-lining';
const sides = [-1, 1];

export function hartmannParts(
  variant: G3Variant,
  m: G3Motion,
  moving: boolean,
) {
  const bare = variant === 'chassis';
  const parts: Part[] = wheels(m.rotation, moving, g);
  if (!moving) {
    parts.push(...frame('viiiv1'), tenderFrame());
    if (!bare)
      parts.push(
        ...engine('viiiv1').map((part) =>
          part.id === 'g3:pump' ? { ...part, origin: p(0.52, 0, -0.23) } : part,
        ),
        fittings(),
        ...tender(),
      );
  }
  if (!bare) parts.push(...lids(m.sand, m.water, 'viiiv1'));
  return parts.map(saxonFinish);
}

function saxonFinish(part: Part): Part {
  const shapes = part.shapes
    .filter((shape) => shape.color !== c.lining)
    .map(bareSaxonSteel);
  if (part.id.startsWith('g3:cab-wall:')) {
    const side = part.id.endsWith(':-1') ? -1 : 1;
    shapes.push(
      ...paintedBorder(side, 1.355, (d) => [
        [-2.04 + d, 1.23 + d],
        [-2.04 + d, 2.437 - d],
        [-0.32 - d, 2.437 - d],
        [-0.32 - d, 1.622 + d],
        [-0.92 - d * 0.33, 1.622 + d],
        [-1.46 - d * 0.33, 1.23 + d],
      ]),
    );
  }
  if (part.id === 'g3:tender-body')
    shapes.push(
      ...sides.flatMap((s) => lining(s, -7.61, 4.94, 1.21, 1.27, 1.349)),
    );
  return { ...part, shapes };
}

function fittings() {
  return g3Part(
    'hartmann-fittings',
    sides.flatMap((s) => [
      ...boilerLine(s),
      ...line(
        [
          [2.72, 3.37],
          [2.72, 3.19],
          [2.46, 2.98],
          [2.46, 1.6],
        ],
        s * 0.72,
        c.green,
        0.018,
      ),
      tube(p(2.72, 0.31 * s, 3.37), p(2.72, 0.72 * s, 3.37), 0.025, c.green),
      ...handrail(s),
      ...feedPipe(s),
      tube(p(4.93, s * 0.762, 1.94), p(4.93, s * 0.56, 1.94), 0.023, c.green),
    ]),
  );
}

function handrail(s: number) {
  const y = (x: number) => s * (x < 1.4 ? 0.785 : 0.635);
  return [
    ...line(
      [
        [-0.34, 2.36],
        [-0.22, 2.36],
        [-0.16, 2.42],
        [-0.16, 2.71],
        [-0.09, 2.78],
        [1.32, 2.78],
      ],
      y(0),
      c.black,
      0.019,
    ),
    tube(p(1.32, y(0), 2.78), p(1.68, y(2), 2.78), 0.019, c.black),
    tube(p(1.68, y(2), 2.78), p(6.26, y(6), 2.78), 0.019, c.black),
    ...[0.1, 1.18, 1.95, 3.4, 4.96, 6.26].map((x) =>
      tube(p(x, s * 0.42, 2.78), p(x, y(x), 2.78), 0.017, c.black),
    ),
  ];
}

function feedPipe(s: number) {
  return line(
    [
      [-0.34, 2.28],
      [-0.05, 2.28],
      [0.14, 2.47],
      [3.25, 2.47],
      [3.5, 2.36],
      [4.5, 2.36],
      [4.68, 1.94],
    ],
    s * 0.762,
    c.green,
    0.018,
  );
}

function tenderDoor(s: number) {
  const y = s * 1.262;
  return [
    box(-2.66, y - 0.024, 1.24, 0.6, 0.048, 1.08, c.green),
    box(-2.66, y - 0.03, 2.32, 0.6, 0.06, 0.035, c.greenLight),
    ...[1.4, 2.13].map((z) =>
      tube(
        p(-2.648, y + s * 0.03, z),
        p(-2.648, y + s * 0.03, z + 0.125),
        0.026,
        c.black,
      ),
    ),
    box(-2.21, y + s * 0.04 - 0.021, 2.14, 0.12, 0.042, 0.032, c.brass),
  ];
}

function tenderFrame() {
  return g3Part(
    'tender-frame',
    [
      ...axles(g.tenderAxles, 0.5, 1.15),
      box(g.rear, -1.34, 1.14, -2.18 - g.rear, 2.68, 0.07, c.black),
      box(-2.39, -0.14, 0.92, 0.42, 0.28, 0.12, c.black),
      ...sides.flatMap((s) => [
        box(g.rear, s * 1.04 - 0.06, 0.83, -2.26 - g.rear, 0.12, 0.31, c.red),
        box(-7.35, s * 1.04 - 0.05, 0.39, 4.52, 0.1, 0.095, c.darkRed),
        ...g.tenderAxles.flatMap((x) => axleBox(x, s)),
        ...steps(s),
        ...tenderDoor(s),
      ]),
    ],
    'tender',
  );
}
function tender() {
  return [
    g3Part(
      'tender-body',
      [
        box(-7.61, -1.33, 1.21, 4.94, 2.66, 1.29, c.green),
        box(-7.61, -1.3, 2.5, 1.17, 2.6, 0.14, c.green),
        box(-7.67, -1.37, 2.48, 5.04, 2.74, 0.055, c.green),
        box(-6.43, -0.98, 2.5, 3.39, 1.96, 0.12, c.green),
        box(-6.43, -0.98, 2.62, 0.06, 1.96, 0.23, c.green),
        ...sides.flatMap(bunker),
      ],
      'tender',
    ),
    {
      ...g3Part('tender-rear', [...rearFittings(), ...waterNeck()], 'tender'),
      origin: p(-0.49),
    },
  ];
}
function bunker(s: number) {
  const profile = [
    [-6.38, 2.83],
    [-5.48, 2.99],
    [-4.7, 3.04],
    [-3.65, 2.94],
    [-3.04, 2.63],
  ];
  const edge = (i: number) =>
    p(profile[i][0], s * 0.958, Math.min(profile[i][1], 2.81));
  const top = (i: number) => p(profile[i][0], 0, profile[i][1]);
  return [
    box(-6.43, s * 0.98 - 0.024, 2.54, 3.39, 0.048, 0.33, c.green),
    ...profile
      .slice(1)
      .map((_, i) =>
        surface([top(i), edge(i), edge(i + 1), top(i + 1)], c.black, 'coal'),
      ),
    ...[-7.55, -6.43, -5.27, -4.11, -2.76].map((x) =>
      box(x, s * 1.335 - 0.01, 1.23, 0.035, 0.02, 1.25, c.greenLight),
    ),
    ...[-7.55, -7.19].map((x) =>
      tube(p(x, s * 1.37, 0.78), p(x, s * 1.37, 2.61), 0.02, c.black),
    ),
    ...[0.87, 1.23, 1.59, 1.95, 2.31].map((z) =>
      tube(p(-7.55, s * 1.37, z), p(-7.19, s * 1.37, z), 0.018, c.black),
    ),
  ];
}

function boilerLine(s: number) {
  return line(
    [
      [-0.32, 2.18],
      [1.45, 2.18],
      [1.73, 2.1],
      [4.4, 2.1],
      [4.69, 1.94],
      [4.93, 1.94],
    ],
    s * 0.762,
    c.green,
    0.023,
  );
}
