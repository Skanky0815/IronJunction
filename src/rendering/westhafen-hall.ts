import { THROUGH_SPACING } from '../test-levels/westhafen-layout';
import { point, type Part, type Vec3 } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
import { BED_TOP } from './track-style';
import { PLATFORM_HEIGHT } from './platform-deck';

const iron = 0x304b46,
  steel = 0x536d66,
  cream = 0xe6d4ad,
  slate = 0x505c62;
const deck = BED_TOP + PLATFORM_HEIGHT;
const half = 120,
  span = THROUGH_SPACING / 2 + 5.5;
const lift = 1.85;
export const HALL_TIE = lift + 6.66;
const rise = 3.2;
const ridgeTop = 6.9 + rise + 0.85;
const eave = 6.9;
const sides = [-1, 1];
const steps = 12;
const arc = (x: number, i: number, dz = 0) => {
  const t = (i - steps / 2) / 6;
  return point(x, span * t, eave + rise * (1 - t * t) + dz);
};
const bar = (a: Vec3, b: Vec3, r = 0.07) => tube(a, b, r, iron, 'platformIron');
const pane = (points: Vec3[], alpha = 0.15) => ({
  ...surface(points, 0xb6d5d4),
  alpha,
});
const part = (id: string, x: number, shapes: Part['shapes']): Part => ({
  id,
  origin: point(x, 0, lift),
  shapes,
});

function post(y: number, base: number) {
  const foot = (w: number, z: number, h: number, color: number) =>
    box(-w / 2, y - w / 2, z, w, w, h, color, 'platformStone');
  return [
    foot(0.78, base, 0.44, 0x948674),
    foot(0.88, base + 0.44, 0.13, 0xcbb89a),
    box(
      -0.15,
      y - 0.15,
      base + 0.57,
      0.3,
      0.3,
      6.32 - base,
      iron,
      'platformIron',
    ),
    box(-0.29, y - 0.29, 6.13, 0.58, 0.58, 0.35, steel, 'platformIron'),
    box(-0.38, y - 0.38, 6.48, 0.76, 0.76, 0.15, cream, 'stationPaint'),
    bar(point(0, y, 4.7), point(0, y * 0.79, 7.45), 0.105),
  ];
}

function frame(i: number) {
  const x = i * 12 - half;
  return part('truss:' + i, x, [
    ...sides.flatMap((s) => (i === 0 ? [] : post(span * s, deck - lift))),
    ...Array.from({ length: steps }, (_, j) => [
      bar(arc(0, j), arc(0, j + 1), 0.115),
      bar(arc(0, j, -0.6), arc(0, j + 1, -0.6), 0.076),
      bar(arc(0, j, j % 2 ? -0.6 : 0), arc(0, j + 1, j % 2 ? 0 : -0.6), 0.048),
    ]).flat(),
    bar(point(0, -span, 6.66), point(0, span, 6.66), 0.055),
    ...[3, 6, 9].map((j) =>
      bar(arc(0, j, -0.6), point(0, arc(0, j).y, 6.66), 0.04),
    ),
  ]);
}

function glazing() {
  return Array.from({ length: steps }, (_, j) => {
    const corners = [
      arc(-half, j),
      arc(half, j),
      arc(half, j + 1),
      arc(-half, j + 1),
    ];
    return [
      ...(j === 5 || j === 6
        ? []
        : [
            j === 0 || j === 11
              ? surface(corners, slate, 'stationSlate')
              : pane(corners),
          ]),
      bar(arc(-half, j), arc(half, j), 0.065),
    ];
  }).flat();
}

function ridge(s: number) {
  const y = (span * s) / 6;
  return [
    pane(
      [
        point(-half, 0, ridgeTop),
        point(half, 0, ridgeTop),
        point(half, 1.65 * s, ridgeTop - 0.42),
        point(-half, 1.65 * s, ridgeTop - 0.42),
      ],
      0.16,
    ),
    ...Array.from({ length: half / 3 + 1 }, (_, i) =>
      bar(
        point(i * 6 - half, 0, ridgeTop),
        point(i * 6 - half, 1.65 * s, ridgeTop - 0.42),
        0.075,
      ),
    ),
    box(
      -half,
      y - 0.06,
      ridgeTop - 0.49,
      half * 2,
      0.12,
      0.16,
      steel,
      'platformIron',
    ),
    ...Array.from({ length: half / 3 + 1 }, (_, i) =>
      bar(
        point(i * 6 - half, y, eave + rise - 0.18),
        point(i * 6 - half, y, ridgeTop - 0.31),
        0.067,
      ),
    ),
  ];
}

function sideWall(s: number) {
  const start = -half;
  const length = half - start;
  const y = s * span;
  return [
    box(start, y - 0.16, 6.56, length, 0.32, 0.36, iron, 'platformIron'),
    box(start, y - 0.2, 6.85, length, 0.4, 0.09, cream, 'stationPaint'),
    box(start, y - 0.08, 5.08, length, 0.16, 0.14, iron, 'platformIron'),
    pane(
      [
        point(start, y, 5.22),
        point(half, y, 5.22),
        point(half, y, 6.56),
        point(start, y, 6.56),
      ],
      0.28,
    ),
    ...Array.from({ length: length / 3 }, (_, i) =>
      bar(point(i * 3 + start, y, 5.22), point(i * 3 + start, y, 6.56), 0.051),
    ),
  ];
}

function endScreen(s: number) {
  const hub = point(0, 0, 6.88);
  return part('arch:' + s, s * half, [
    pane(
      Array.from({ length: 13 }, (_, i) => arc(0, i)),
      0.32,
    ),
    ...Array.from({ length: 11 }, (_, i) => bar(hub, arc(0, i + 1), 0.068)),
    box(-0.15, -span, 6.5, 0.3, 2 * span, 0.43, iron, 'platformIron'),
    ...clockFace(s),
  ]);
}

function clockFace(s: number) {
  const dial = (d: number) => point(s * d, 0, 7.48);
  const tick = (i: number, r: number) =>
    point(
      s * 0.43,
      -s * r * Math.sin((i * Math.PI) / 6),
      7.48 + r * Math.cos((i * Math.PI) / 6),
    );
  return [
    tube(dial(0), dial(0.35), 1.04, iron, 'platformIron'),
    tube(dial(0.35), dial(0.39), 0.9, 0xffedc4, 'stationPaint'),
    ...Array.from({ length: 12 }, (_, i) =>
      bar(tick(i, 0.7), tick(i, 0.84), 0.036),
    ),
    bar(dial(0.43), tick(10, 0.49), 0.055),
    bar(dial(0.43), tick(2, 0.66), 0.04),
  ];
}

function pendant(y: number, height: number) {
  return [
    bar(point(6, y, height), point(6, y, 4.53), 0.038),
    tube(point(6, y, 4.53), point(6, y, 4.4), 0.35, iron, 'platformIron'),
    tube(point(6, y, 4.4), point(6, y, 4.08), 0.2, 0xffe1ad, 'lampGlass'),
  ];
}
function bay(i: number) {
  return part('bay:' + i, 12 * i - half, [
    ...sides.flatMap((s) => [
      bar(
        point(i === 0 ? 3.6 : 0, span * s, 4.78),
        point(i === 0 ? 5.6 : 2, span * s, 6.62),
        0.092,
      ),
      bar(point(12, span * s, 4.78), point(10, span * s, 6.62), 0.092),
    ]),
    ...pendant(0, ridgeTop),
    ...Array.from({ length: steps }, (_, j) =>
      bar(arc(6, j), arc(6, j + 1), 0.052),
    ),
  ]);
}

export function hallParts(): Part[] {
  return [
    part(
      'entrance-supports',
      3.6 - half,
      sides.flatMap((s) => post(span * s, deck - lift)),
    ),
    part('roof', 0, [
      ...glazing(),
      ...sides.flatMap((s) => ridge(s)),
      ...sides.flatMap((s) => sideWall(s)),
      bar(point(-half, 0, ridgeTop), point(half, 0, ridgeTop), 0.095),
    ]),
    ...Array.from({ length: half / 6 + 1 }, (_, i) => frame(i)),
    ...Array.from({ length: half / 6 }, (_, i) => bay(i)),
    ...sides.map((s) => endScreen(s)),
  ];
}
