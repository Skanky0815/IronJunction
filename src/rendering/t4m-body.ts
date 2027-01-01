import { citySand, t4mInlets } from '../shared/t11-geometry';
import { extrude } from './t11-tank-body';
import { point as p, type Part } from './modular/assembly';
import { box, tube, surface } from './platform-primitives';
import { panelContour } from './prussian-panel';
import { t11CabRoof, t11CabEnds } from './t11-cab-roof';
import { T11 as c, t11Part as part } from './t11-spec';
import { CAB_GLASS_ALPHA } from './p8-cab-front';
import { t11Lantern } from './t11-lamps';
import { t11Boiler } from './t11-boiler';
import { cityLayouts } from './t11-layout';
import { t11Details } from './t11-details';
import { t11WaterNeck } from './t11-water-lid';
import { t11Hatches } from './t11-hatches';
import { tiltT11Part } from './t11-hinge';
import { t11Opening, type T11Motion } from './t11-motion';
import { boilerRing } from './boiler-ring';
const g = cityLayouts.t4m;
const sides = [-1, 1];
export const deckZ = 1.36;
const top = deckZ + 1.06;
const rear = -4.04;
const waterX = t4mInlets.water.x;
const front = -1.98;
const bunkerBase = -4.55;
const rearAt = (z: number) =>
  bunkerBase - (0.105 * (z - deckZ)) / (top - deckZ);
const bunkerEnd = rearAt(top);
export const lamps = (end: number, s: number) =>
  p(end > 0 ? 4.37 : -4.735, s * 0.99, end > 0 ? deckZ + 0.19 : 1.38);
export function supplyPoint(id: string) {
  if (id === 'crew:bunker-rear') return p(rearAt(2.1) - 0.1, 0, 2.14);
  if (id === 'coal:fill') return p((rear + bunkerEnd) / 2, 0, top + 0.045);
  if (id === 'hatch:coal') return p(rear, 0, top);
  if (id === 'sand:fill') return { ...citySand.t4m };
  if (id.includes('water:')) {
    const s = id.endsWith('left') ? -1 : 1;
    return id.startsWith('hatch')
      ? p(waterX, s * 0.77, top + 0.08)
      : p(waterX, s * 0.99, top + 0.105);
  }
}
export function lids(m: T11Motion) {
  return t11Hatches(m).map((q) => {
    if (q.id === 't11:hatch:coal')
      return tiltT11Part(
        part(
          'hatch:coal',
          [
            box(
              bunkerEnd - rear,
              -1.29,
              0,
              rear - bunkerEnd,
              2.58,
              0.045,
              c.black,
            ),
          ],
          p(rear, 0, top),
        ),
        'y',
        1.35 * t11Opening(m.coal),
      );
    const origin = q.id.endsWith('sand')
      ? p(-0.395, 0, 3.31)
      : p(waterX, q.origin.y, top + 0.08);
    return { ...q, origin };
  });
}
function panel(a: number, b: number, y: number, sloped = false) {
  const l = deckZ + 0.09,
    h = top - 0.068;
  return panelContour(
    [
      [a + 0.05, l],
      [b - 0.05, l],
      [b, l + 0.05],
      [b, h - 0.05],
      [b - 0.05, h],
      [a + 0.05, h],
      [a, h - 0.05],
      [a, l + 0.05],
    ].map(([x, z]) => [
      sloped && x < a + 0.1 ? x + rearAt(z) - bunkerBase : x,
      z,
    ]),
    y,
    0.047,
  );
}
function tank(s: number) {
  const y = s > 0 ? 0.56 : -1.29;
  return part('water-tank:' + s, [
    box(front, y, deckZ, -0.39 - front, 0.73, top - deckZ, c.green),
    box(-2.98, s > 0 ? 1.19 : -1.29, deckZ, 1, 0.1, top - deckZ, c.green),
    box(front, y - 0.01, top, -0.37 - front, 0.75, 0.04, c.green),
    box(-2.98, s > 0 ? 1.18 : -1.3, top, 1, 0.12, 0.04, c.green),
    ...panel(-2.91, -0.46, s * 1.296),
    ...[-0.42, -2.945].map((x) =>
      box(x, s * 1.29 - 0.013, deckZ, 0.03, 0.026, top - deckZ, c.greenLight),
    ),
  ]);
}
function bunkerSide(s: number) {
  return [
    ...extrude(
      [
        [bunkerBase, deckZ],
        [rear, deckZ],
        [rear, top],
        [bunkerEnd, top],
      ],
      s > 0 ? 1.24 : -1.29,
      0.05,
      c.green,
    ),
    box(rear, s > 0 ? 1.19 : -1.29, deckZ, 0.39, 0.1, top - deckZ, c.green),
    ...panel(bunkerBase + 0.085, -3.73, s * 1.296, true),
    ...[1.67, 2.04].map((z) =>
      box(rearAt(z) + 0.16, s * 1.32 - 0.042, z, 0.22, 0.084, 0.026, c.black),
    ),
  ];
}
function bunker() {
  const fill = rearAt(2.34) + 0.05;
  return [
    part('coal-bunker', [
      ...extrude(
        [
          [bunkerBase, deckZ],
          [bunkerBase + 0.05, deckZ],
          [bunkerEnd + 0.05, top],
          [bunkerEnd, top],
        ],
        -1.24,
        2.48,
        c.green,
      ),
      ...sides.flatMap(bunkerSide),
    ]),
    part('coal-fill', [
      box(fill, -1.24, 2.34, rear - fill, 2.48, 0.03, 0x30352b, 'coal'),
    ]),
    bunkerStep(),
  ];
}
function bunkerStep() {
  return part('bunker-rear-footboard', [
    box(rearAt(2.1) - 0.18, -0.57, 2.1, 0.19, 1.14, 0.04, c.black),
    ...sides.map((s) =>
      tube(
        p(rearAt(1.92), s * 0.46, 1.92),
        p(rearAt(2.1) - 0.15, s * 0.46, 2.1),
        0.018,
        c.black,
      ),
    ),
  ]);
}
function corner(s: number, x: number, d: number, r: number, z: number) {
  const y = s * 1.273;
  const arc = Array.from({ length: 6 }, (_, i) =>
    p(
      x + d * r * (1 - Math.cos((i * Math.PI) / 10)),
      y,
      z - r + r * Math.sin((i * Math.PI) / 10),
    ),
  );
  return arc
    .slice(1)
    .map((b, i) =>
      surface(
        [p(x, y, z), ...(s * d > 0 ? [b, arc[i]] : [arc[i], b])],
        c.green,
      ),
    );
}
function paneRim(x: number, y: number) {
  const corners = [
    [x + 0.269, 3.244],
    [x + 0.106, 3.244],
    [x + 0.106, 2.766],
    [x + 0.269, 2.766],
  ];
  return corners.flatMap(([a, b], i) =>
    Array.from({ length: 5 }, (_, j) => {
      const angle = ((i + j / 4) * Math.PI) / 2;
      return p(a + 0.106 * Math.cos(angle), y, b + 0.106 * Math.sin(angle));
    }),
  );
}
function pane(x: number, s: number) {
  const y = s * 1.275,
    rim = paneRim(x, y);
  return [
    {
      ...surface(
        (s > 0 ? [...rim].reverse() : rim).map((v) => ({ ...v, y: s * 1.235 })),
        c.glass,
      ),
      alpha: CAB_GLASS_ALPHA,
    },
    ...rim.flatMap((v, i) => {
      const next = rim[(i + 1) % rim.length];
      const edge = p(
        x + (v.x > x + 0.1875 ? 0.375 : 0),
        y,
        v.z > 3.005 ? 3.35 : 2.66,
      );
      return [
        tube(v, next, 0.013, c.greenLight),
        ...(i % 5 === 4
          ? []
          : [surface(s > 0 ? [edge, v, next] : [edge, next, v], c.green)]),
      ];
    }),
  ];
}
function cabSide(s: number) {
  const y = s * 1.235;
  const wall = (x: number, z: number, w: number, h: number) =>
    box(x, y - 0.035, z, w, 0.07, h, c.green);
  return part('cab-side:' + s, [
    wall(rear, top, 0.39, 3.53 - top),
    wall(-3.65, 3.35, 1.67, 0.18),
    wall(-2.98, top, 1, 0.24),
    wall(-2.98, 2.66, 0.07, 0.69),
    wall(-2.535, 2.66, 0.09, 0.69),
    wall(-2.07, 2.66, 0.09, 0.69),
    ...[-2.91, -2.445].flatMap((x) => pane(x, s)),
    ...corner(s, -3.65, 1, 0.16, 3.35),
    ...corner(s, -2.98, -1, 0.16, 3.35),
    ...[-3.65, -2.98].map((x) =>
      tube(p(x, s * 1.32, deckZ), p(x, s * 1.32, 2.6), 0.019, c.greenLight),
    ),
    box(rear, s * 1.27 - 0.022, 3.49, 2.06, 0.044, 0.055, c.greenLight),
  ]);
}
function cab() {
  return [
    ...sides.flatMap((s) => [
      cabSide(s),
      part('cab-door:' + s, [
        box(-3.65, s * 1.235 - 0.035, deckZ, 0.67, 0.07, top - deckZ, c.green),
        box(-3.2, s * 1.285 - 0.027, 2.2, 0.16, 0.054, 0.025, c.black),
      ]),
    ]),
    ...[rear, front].map((x, i) =>
      part('cab-sill:' + i, [box(x, -1.23, deckZ, 0.07, 2.46, 0.08, c.green)]),
    ),
    ...t11CabEnds(0.024).map((q, i) => ({
      ...q,
      origin: p(i ? front - c.cabFront : rear - c.cabRear, 0, -0.12),
    })),
    part('cab-floor', [
      box(rear, -1.2, deckZ - 0.04, 2.06, 2.4, 0.04, c.black),
    ]),
    part('cab-interior', [box(-2.39, -0.61, deckZ, 0.48, 1.22, 0.97, c.black)]),
    part('cab-roof', t11CabRoof(-4.1, -1.86, 1.39, 3.53, 0.25)),
    part('ventilator', [box(-3.11, -0.5, 3.73, 0.76, 1, 0.145, c.black)]),
    part('ventilator-roof', t11CabRoof(-3.16, -2.3, 0.56, 3.875, 0.05)),
  ];
}
function kettle() {
  const axis = (x: number) => p(x, 0, g.boilerZ);
  return [
    part('boiler', [
      tube(axis(-1.95), axis(2.68), 0.73, c.green),
      ...[-1.42, 0.02, 1.43, 2.63].map((x) =>
        boilerRing(x, { boilerZ: g.boilerZ, boilerRadius: 0.73 }),
      ),
    ]),
    part('smokebox', [
      tube(axis(2.68), axis(3.84), 0.74, c.black),
      tube(axis(3.79), axis(3.85), 0.76, c.black),
      box(2.77, -0.44, deckZ, 1, 0.88, 0.6, c.black),
    ]),
    ...t11Boiler()
      .filter((q) => !['t11:boiler', 't11:smokebox'].includes(q.id))
      .map(fitting),
    ...sides.map(pipework),
  ];
}
function fitting(q: Part) {
  switch (q.id.slice(4)) {
    case 'chimney':
      return { ...q, origin: p(g.chimney - 4, 0, g.height - 4.2) };
    case 'smokebox-door':
      return { ...q, origin: p(3.84 - 4.5, 0, g.boilerZ - c.boilerZ) };
    case 'steam-dome':
      return { ...q, origin: p(0.57 - 2.03, 0, -0.08) };
    case 'sand-box':
      return { ...q, origin: p(-0.655, 0, -0.22) };
    default:
      return { ...q, origin: p(-0.18, 0, -0.14) };
  }
}
function pipework(s: number) {
  const at = (x: number, z: number) => p(x, s * 0.755, z);
  const route = [
    at(-1.91, 2.75),
    at(0.01, 2.75),
    at(0.12, 2.64),
    at(0.12, 2.12),
    at(0.24, 2),
    at(0.63, 2),
  ];
  return part('steam-pipes:' + s, [
    ...handrail(s),
    ...route.slice(1).map((b, i) => tube(route[i], b, 0.026, c.greenLight)),
    ...[-1.01, -0.51].map((x, i) =>
      tube(
        p(x, s * 0.31, 3.18),
        p(i ? 0.16 : -1.53, s * 0.78, deckZ),
        0.016,
        c.green,
      ),
    ),
    tube(at(0.63, 2), p(0.63, s * 0.53, 2), 0.045, c.green),
    box(2.83, s > 0 ? 0.55 : -0.9, deckZ, 0.58, 0.35, 2.75 - deckZ, c.black),
    tube(p(2.18, s * 1.1, 1.24), p(2.18, s * 1.1, 1.71), 0.1, c.black),
    tube(p(2.18, s * 1.1, 1.65), p(3.08, s * 0.75, 1.65), 0.093, c.black),
  ]);
}
function fixtures() {
  const pump = t11Details('t93').find((q) => q.id === 't11:air-pump')!;
  return [
    { ...pump, origin: p(-1.41, 0, -0.42) },
    part('pump-pipes', [
      tube(p(2.61, 0.94, 2.68), p(2.61, 0.94, 2.86), 0.026, c.black),
      tube(p(2.61, 0.94, 2.86), p(2.61, 0.69, 2.86), 0.026, c.black),
      tube(p(2.61, 0.94, 1.98), p(2.79, 0.94, 1.98), 0.023, c.greenLight),
      tube(p(2.79, 0.94, 1.98), p(2.79, 0.94, deckZ), 0.023, c.greenLight),
    ]),
    part('bell', [
      box(3.26, -0.1, 3.52, 0.47, 0.2, 0.04, c.black),
      tube(p(3.65, 0, 3.56), p(3.65, 0, 3.75), 0.154, c.black),
      tube(p(3.65, 0, 3.55), p(3.65, 0, 3.58), 0.18, c.black),
      tube(p(3.65, 0, 3.75), p(3.65, 0, 3.8), 0.065, c.black),
    ]),
    part('top-lantern', [
      box(3.72, -0.08, 3.04, 0.36, 0.16, 0.044, c.black),
      ...t11Lantern(4, 0, 3.22),
    ]),
  ];
}
function headlights() {
  return sides.flatMap((s) =>
    sides.map((e) => {
      const { x, y, z } = lamps(e, s);
      return part('lamp:' + e + ':' + s, [
        box(x - 0.07, y - 0.06, z - 0.19, 0.14, 0.12, 0.14, c.black),
        ...(e < 0
          ? [box(x - 0.08, y - 0.09, z - 0.215, 0.34, 0.18, 0.028, c.black)]
          : []),
        ...t11Lantern(x, y, z, e),
      ]);
    }),
  );
}
export function schwerinBody() {
  return [
    ...cab(),
    ...bunker(),
    ...kettle(),
    ...fixtures(),
    ...headlights(),
    ...sides.flatMap((s) => [
      tank(s),
      { ...t11WaterNeck(s), origin: p(waterX, s * 0.99, top) },
    ]),
  ];
}

function handrail(s: number) {
  return [
    tube(
      p(-1.91, s * 0.69, 2.86),
      p(3.74, s * 0.69, 2.86),
      0.023,
      c.greenLight,
    ),
    ...[-1.4, 0.03, 1.45, 2.68, 3.71].map((x) =>
      tube(p(x, s * 0.45, 2.86), p(x, s * 0.7, 2.86), 0.02, c.green),
    ),
  ];
}
