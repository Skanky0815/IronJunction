import { talbotLoad, talbotGates } from './el-talbot-load';
import type { Talbot } from '../shared/el-talbot';
import { point as p, placeAssembly, type Vec3 } from './modular/assembly';
import { endFittings } from './goods-wagon-frame';
import { wagonAxle } from './goods-wagon-running-gear';
import { box, surface, tube } from './platform-primitives';
import { ends, part } from './ot-body';

import { black, iron, edge, omtParts } from './el-talbot-omt';
export function talbotAnchors(t: Talbot): Record<string, Vec3> {
  const h = t.length / 2,
    short = t.key === 'el425';
  return Object.fromEntries([
    ...(!short ? [['brakemanStand', p(5.41, 0, 1.23)]] : []),
    ...t.bays.flatMap((x, i) =>
      ends.map((s) => [
        'outlet:' + i + ':' + s,
        p(x, s * (short ? 1.39 : 1.28), short ? 0.54 : 0.26),
      ]),
    ),
    ['cargo', p(0, 0, short ? 2.32 : 1.88)],
    ...t.bays.map((x, i) => ['outlet:' + i, p(x, 0, short ? 0.54 : 0.26)]),
    ...t.axles.flatMap((x, i) => [
      ['axle:' + i, p(x, 0, 0.5)],
      ...ends.map((s) => ['wheel:' + i + ':' + s, p(x, s * 0.75)]),
    ]),
    ...ends.flatMap((e) => [
      ['shunter:' + e, p(e * (h - 1.02), -e * (short ? 1.12 : 1), 1.23)],
      ['coupling:' + e, p(e * (h - 0.2), 0, 1.04)],
      ['couplingTrigger:' + e, p(e * h, 0, 1.04)],
      ['tail:round:' + e, p(e * (h - 0.12), -e * 0.875, 1.1)],
      ...ends.flatMap((s) => [
        ['buffer:' + e + ':' + s, p(e * h, s * 0.875, 1.04)],
        ['tail:' + e + ':' + s, p(e * (h - 0.7), s * 1.17, 2.16)],
      ]),
    ]),
  ]);
}

function rimWall(t: Talbot, s: number) {
  const r = t.rim,
    y = s * 1.34,
    n = 6;
  return [
    box(-r, y - 0.025, 1.87, 2 * r, 0.05, 1.06, iron, 'coachPaint'),
    box(s * r - 0.025, -1.34, 1.87, 0.05, 2.68, 1.06, iron, 'coachPaint'),
    ...[1.85, 2.92].flatMap((z) => [
      box(-r - 0.05, y - 0.06, z, 2 * r + 0.1, 0.12, 0.05, edge),
      box(s * r - 0.05, -1.31, z, 0.1, 2.62, 0.05, edge),
    ]),
    ...Array.from({ length: n + 1 }, (_, i) =>
      box(
        -r + (i * 2 * r) / n - 0.045,
        y + s * 0.044 - 0.023,
        1.89,
        0.09,
        0.046,
        1.03,
        edge,
      ),
    ),
    ...slopes(r, s, y),
    ...ribs(r, s, y),
  ];
}
function slopes(r: number, s: number, y: number) {
  return [
    surface(
      [
        p(-r, y, 1.88),
        p(r, y, 1.88),
        p(r - 0.36, s * 0.66, 1.24),
        p(0.36 - r, s * 0.66, 1.24),
      ],
      iron,
      'coachPaint',
    ),
    surface(
      [
        p(s * r, -1.34, 1.88),
        p(s * r, 1.34, 1.88),
        p(s * (r - 0.36), 0.66, 1.24),
        p(s * (r - 0.36), -0.66, 1.24),
      ],
      black,
      'coachPaint',
    ),
  ];
}
function ribs(r: number, s: number, y: number) {
  return [
    box(-r - 0.08, y - 0.07, 1.65, 2 * r + 0.16, 0.14, 0.08, iron),
    ...ends.map((e) =>
      tube(
        p(e * (r - 0.4), s * 0.95, 1.2),
        p(e * (r - 0.1), y, 1.88),
        0.067,
        iron,
      ),
    ),
  ];
}

function chute(x: number, w: number, s: number) {
  const a = x - w / 2,
    b = x + w / 2,
    y = s * 1.28;
  return [
    surface(
      [
        p(a, s * 0.65, 1.24),
        p(b, s * 0.65, 1.24),
        p(b, y, 0.26),
        p(a, y, 0.26),
      ],
      iron,
      'coachPaint',
    ),
    ...ends.map((e) => {
      const d = x + (e * w) / 2;
      return surface(
        [p(d, 0, 0.26), p(d, y, 0.26), p(d, s * 0.65, 1.24), p(d, 0, 1.24)],
        black,
        'coachPaint',
      );
    }),
    box(a, y - 0.035, 0.25, w, 0.07, 0.07, edge),
  ];
}
function deck(t: Talbot, e: number) {
  if (t.key === 'el425') return shortDeck(e);
  const r = t.rim,
    h = t.length / 2 - 0.65,
    x = e * (h - 0.06);
  return [
    box(e > 0 ? r : -h, -1.22, 1.16, h - r, 2.44, 0.07, black, 'coachPaint'),
    tube(p(x, -1.17, 2.14), p(x, 1.17, 2.14), 0.031, black),
    ...[-1.17, 0, 1.17].map((y) =>
      tube(p(x, y, 1.22), p(x, y, 2.14), 0.03, black),
    ),
    ...ends.flatMap((s) => [
      tube(p(x, s * 1.17, 1.69), p(x, 0, 1.69), 0.022, black),
      ...crank(r, e, s),
      ...step(h, e, s),
    ]),
  ];
}
function shortDeck(e: number) {
  const steps = ends.flatMap((s) => step(4.35, e, s));
  if (e > 0) return steps;
  return [
    ...steps,
    box(-4.35, -1.29, 1.16, 0.59, 2.58, 0.07, black),
    ...ends.map((s) =>
      tube(p(-4.28, s * 1.14, 1.22), p(-4.28, s * 1.14, 2.18), 0.028, black),
    ),
    tube(p(-4.28, -1.14, 2.18), p(-4.28, 1.14, 2.18), 0.028, black),
  ];
}
function crank(r: number, e: number, s: number) {
  return [
    tube(
      p(e * (r + 0.09), s * 0.76, 1.22),
      p(e * (r + 0.09), s * 0.76, 2.35),
      0.026,
      black,
    ),
    tube(
      p(e * (r + 0.09), s * 0.76, 2.35),
      p(e * (r + 0.34), s * 0.76, 2.35),
      0.023,
      black,
    ),
    tube(
      p(e * (r + 0.34), s * 0.76, 2.35),
      p(e * (r + 0.34), s * 0.76, 2.21),
      0.026,
      black,
    ),
  ];
}
function step(h: number, e: number, s: number) {
  return [
    box(e > 0 ? h - 0.54 : -h, s * 1.26 - 0.12, 0.75, 0.54, 0.24, 0.055, black),
    tube(
      p(e * (h - 0.31), s * 1.19, 0.76),
      p(e * (h - 0.31), s * 1.19, 1.13),
      0.04,
      iron,
    ),
  ];
}

function frame(t: Talbot, s: number) {
  const h = t.length / 2 - 0.65,
    y = s * (t.key === 'el425' ? 0.56 : 1.1);
  return [
    box(-h, y - 0.06, 0.98, h * 2, 0.12, 0.2, black),
    box(-h, y - 0.09, 1.13, h * 2, 0.18, 0.05, black),
    box(s * (t.rim - 0.33) - 0.08, -1.12, 1.1, 0.16, 2.24, 0.11, black),
    ...(t.axles.length === 4
      ? ends.flatMap((e) => [
          box(e * 4.4 - 1.02, y - 0.065, 0.73, 2.04, 0.13, 0.18, black),
          ...ends.map((d) =>
            tube(
              p(e * 4.4, y, 0.56),
              p(e * 4.4 + d * 0.81, y, 0.84),
              0.056,
              iron,
            ),
          ),
        ])
      : []),
  ];
}

function hopper(t: Talbot) {
  const braces = [-3, -1.5, 0, 1.5, 3];
  return part('hopper', [
    box(-t.rim + 0.36, -0.66, 1.19, 2 * t.rim - 0.72, 1.32, 0.05, black),
    ...ends.flatMap((s) => rimWall(t, s)),
    ...braces.map((x) => box(x - 0.035, -1.34, 2.82, 0.07, 2.68, 0.11, edge)),
  ]);
}
export function placedTalbot(t: Talbot, yaw: number, fill = 0, open = 0) {
  const parts = [
    { id: 'ot', origin: p(), yaw, anchors: talbotAnchors(t), shapes: [] },
    part(
      'frame',
      ends.flatMap((s) => frame(t, s)),
    ),
    ...ends.map((e) =>
      part(
        'end:' + e,
        endFittings(e, false, false, 'none'),
        p(e * (t.length / 2 - 0.65)),
      ),
    ),
    ...ends.map((e) => part('platform:' + e, deck(t, e))),
    ...(t.key === 'el425' ? omtParts(t) : longHopper(t)),
    ...talbotGates(t, open),
    ...talbotLoad(t, fill),
    ...t.axles
      .flatMap((x, i) => wagonAxle(x, i, true, 0, 3))
      .map((a) => part(a.id.slice(4), a.shapes, a.origin)),
  ];
  return placeAssembly({ id: 'ot', parts }, {});
}

function longHopper(t: Talbot) {
  return [
    hopper(t),
    part('brake', [
      tube(p(5.77, 0, 1.2), p(5.77, 0, 2.14), 0.036, black),
      tube(p(5.77, -0.21, 2.14), p(5.77, 0.21, 2.14), 0.027, edge),
    ]),

    ...t.bays.map((x, i) =>
      part(
        'chute:' + i,
        ends.flatMap((s) => chute(x, t.pitch, s)),
      ),
    ),
  ];
}
