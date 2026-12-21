import type { HallPlan } from '../levels/station-structures';
import { point, type Part, type Vec3 } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
import { BED_TOP } from './track-style';
import { PLATFORM_HEIGHT } from './platform-deck';

const iron = 0x304b46,
  steel = 0x536d66,
  cream = 0xe6d4ad,
  slate = 0x505c62;
const deck = BED_TOP + PLATFORM_HEIGHT;
const eave = 6.9;
const sides = [-1, 1];
const steps = 12;
function hallDimensions(plan: HallPlan) {
  const { length, spacing, overhang, lift, rise, bayLength, entranceInset } =
    plan;
  const half = length / 2,
    span = spacing / 2 + overhang;
  const count = Math.ceil(length / bayLength),
    pitch = length / count;
  if (
    ![count, pitch, spacing, span, rise, entranceInset, lift].every(
      Number.isFinite,
    ) ||
    count < 1 ||
    pitch <= 0 ||
    spacing < 0 ||
    span <= 0 ||
    rise <= 0 ||
    entranceInset < 0 ||
    entranceInset + 2 >= pitch
  )
    throw new RangeError('Ungültige Hallenmaße');
  return { half, span, lift, rise, count, pitch, entranceInset };
}
export function hallGeometry(plan: HallPlan) {
  const dimensions = hallDimensions(plan);
  const { lift, rise, span } = dimensions;
  const ridgeTop = eave + rise + 0.85;
  const arc = (x: number, i: number, dz = 0) => {
    const t = (i - steps / 2) / 6;
    return point(x, span * t, eave + rise * (1 - t * t) + dz);
  };
  const part = (id: string, x: number, shapes: Part['shapes']): Part => ({
    id,
    origin: point(x, 0, lift),
    shapes,
  });

  return { ...dimensions, ridgeTop, arc, part, tie: lift + 6.66 };
}
type Roof = ReturnType<typeof hallGeometry>;
const bar = (a: Vec3, b: Vec3, r = 0.07) => tube(a, b, r, iron, 'platformIron');
const pane = (points: Vec3[], alpha = 0.15) => ({
  ...surface(points, 0xb6d5d4),
  alpha,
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

function frame(g: Roof, i: number) {
  const { half, span, lift, arc, part, pitch } = g;
  const x = i * pitch - half;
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

function glazing(g: Roof) {
  const { half, arc } = g;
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

function ridge(g: Roof, s: number) {
  const { half, span, ridgeTop, count, pitch } = g;
  const y = (span * s) / 6;
  const edge = Math.max(1.65, Math.abs(y) + 0.35) * s;
  return [
    pane(
      [
        point(-half, 0, ridgeTop),
        point(half, 0, ridgeTop),
        point(half, edge, ridgeTop - 0.42),
        point(-half, edge, ridgeTop - 0.42),
      ],
      0.16,
    ),
    ...Array.from({ length: 2 * count + 1 }, (_, i) =>
      bar(
        point((i * pitch) / 2 - half, 0, ridgeTop),
        point((i * pitch) / 2 - half, edge, ridgeTop - 0.42),
        0.075,
      ),
    ),
    ...ridgeSupport(g, y),
  ];
}
function ridgeSupport(g: Roof, y: number) {
  const { half, rise, ridgeTop, count, pitch } = g;
  return [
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
    ...Array.from({ length: 2 * count + 1 }, (_, i) =>
      bar(
        point((i * pitch) / 2 - half, y, eave + rise - 0.18),
        point((i * pitch) / 2 - half, y, ridgeTop - 0.31),
        0.067,
      ),
    ),
  ];
}

function sideWall(g: Roof, s: number) {
  const { half, span, count, pitch } = g;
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
    ...Array.from({ length: 4 * count }, (_, i) =>
      bar(
        point((i * pitch) / 4 + start, y, 5.22),
        point((i * pitch) / 4 + start, y, 6.56),
        0.051,
      ),
    ),
  ];
}

function endScreen(g: Roof, s: number) {
  const { half, span, arc, part } = g;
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

function pendant(g: Roof, y: number, height: number) {
  const { pitch } = g;
  return [
    bar(point(pitch / 2, y, height), point(pitch / 2, y, 4.53), 0.038),
    tube(
      point(pitch / 2, y, 4.53),
      point(pitch / 2, y, 4.4),
      0.35,
      iron,
      'platformIron',
    ),
    tube(
      point(pitch / 2, y, 4.4),
      point(pitch / 2, y, 4.08),
      0.2,
      0xffe1ad,
      'lampGlass',
    ),
  ];
}
function bay(g: Roof, i: number) {
  const { half, span, ridgeTop, arc, part, pitch, entranceInset } = g;
  return part('bay:' + i, pitch * i - half, [
    ...sides.flatMap((s) => [
      bar(
        point(i === 0 ? entranceInset : 0, span * s, 4.78),
        point(i === 0 ? entranceInset + 2 : 2, span * s, 6.62),
        0.092,
      ),
      bar(
        point(pitch, span * s, 4.78),
        point(pitch - 2, span * s, 6.62),
        0.092,
      ),
    ]),
    ...pendant(g, 0, ridgeTop),
    ...Array.from({ length: steps }, (_, j) =>
      bar(arc(pitch / 2, j), arc(pitch / 2, j + 1), 0.052),
    ),
  ]);
}

export function hallParts(plan: HallPlan): Part[] {
  const g = hallGeometry(plan);
  const { half, span, lift, part, ridgeTop, count, entranceInset } = g;
  return [
    part(
      'entrance-supports',
      entranceInset - half,
      sides.flatMap((s) => post(span * s, deck - lift)),
    ),
    part('roof', 0, [
      ...glazing(g),
      ...sides.flatMap((s) => ridge(g, s)),
      ...sides.flatMap((s) => sideWall(g, s)),
      bar(point(-half, 0, ridgeTop), point(half, 0, ridgeTop), 0.095),
    ]),
    ...Array.from({ length: count + 1 }, (_, i) => frame(g, i)),
    ...Array.from({ length: count }, (_, i) => bay(g, i)),
    ...sides.map((s) => endScreen(g, s)),
  ];
}
