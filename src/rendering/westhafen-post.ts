import { point, type Part } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
import { stationParts } from './station-model';

const green = 0x38594c;
const slate = 0x48525c;
const white = 0xfff9e9;
const oak = 0x49332b;

function door(x: number, s: number) {
  const panel = (dx: number, z: number, w: number, h: number, color = green) =>
    box(
      x + dx - w / 2,
      s * 3.47 - 0.04,
      z,
      w,
      0.08,
      h,
      color,
      'platformGreenWood',
    );
  return [
    panel(0, 0.82, 2.52, 2.38),
    ...doorFrame(x, s),
    ...[-1.24, 0, 1.24].map((dx) => panel(dx, 0.8, 0.09, 3.03, 0x253f36)),
    ...[-1, 1].map((i) =>
      tube(
        point(x + i * 1.14, s * 3.54, 0.99),
        point(x + i * 0.08, s * 3.54, 3.04),
        0.048,
        0x567665,
        'platformGreenWood',
      ),
    ),
  ];
}

function doorFrame(x: number, s: number) {
  return [
    ...[-1, 0, 1].map((i) =>
      box(
        x + i * 0.8 - 0.37,
        s * 3.48 - 0.04,
        3.21,
        0.74,
        0.08,
        0.57,
        0x769194,
        'windowGlass',
      ),
    ),
    box(
      x - 1.42,
      s * 3.5 - 0.12,
      3.84,
      2.84,
      0.24,
      0.19,
      0xd4bb92,
      'platformStone',
    ),
  ];
}
function side(s: number) {
  const edge = s * 3.76;
  return [
    ...[0.95, 4.9, 8.85].flatMap((x) => door(x, s)),
    ...[-0.86, 2.92, 6.88, 10.66].map((x) =>
      box(
        x - 0.14,
        s * 3.45 - 0.14,
        0.8,
        0.28,
        0.28,
        3.65,
        oak,
        'platformWeatheredWood',
      ),
    ),
    surface(
      [
        point(-1, 0, 6.04),
        point(11.13, 0, 6.04),
        point(11.13, edge, 4.47),
        point(-1, edge, 4.47),
      ],
      slate,
      'stationSlate',
    ),
    box(-1, edge - 0.07, 4.34, 12.13, 0.14, 0.15, green, 'platformGreenWood'),
    box(-1, s * 3.63 - 0.23, 0, 11.8, 0.46, 0.82, 0x978d7b, 'platformStone'),
  ];
}

function canopy() {
  return [
    box(-1, 3.4, 0, 12.1, 1.8, 0.82, 0xb5a389, 'platformStone'),
    surface(
      [
        point(-1, 3.38, 4.31),
        point(11, 3.38, 4.31),
        point(11, 5.22, 4),
        point(-1, 5.22, 4),
      ],
      slate,
      'stationSlate',
    ),
    box(-1, 5.12, 3.86, 12, 0.13, 0.16, green, 'platformIron'),
    ...[-0.86, 2.92, 6.88, 10.66].map((x) =>
      tube(
        point(x, 3.54, 2.78),
        point(x, 5.17, 3.96),
        0.065,
        green,
        'platformIron',
      ),
    ),
  ];
}

export function postOffice(): Part[] {
  const office = stationParts('tower').map(postFinish);
  const shapes = [
    box(-1, -3.4, 0, 11.8, 6.8, 4.62, white, 'hutPlaster'),
    surface(
      [point(10.8, -3.4, 4.62), point(10.8, 3.4, 4.62), point(10.8, 0, 6.04)],
      white,
      'hutPlaster',
    ),
    box(10.8, -3.4, 0, 0.12, 6.8, 0.82, 0x978d7b, 'platformStone'),
    box(10.8, -0.72, 4.69, 0.06, 1.44, 0.55, green, 'platformGreenWood'),
    ...[-1, 1].flatMap(side),
    ...canopy(),
    ...timberWork(),
  ];
  return [...office, { id: 'sorting-hall', origin: point(), shapes }];
}

function postFinish(p: Part): Part {
  if (!p.parent) return { ...p, origin: point(-4.5) };
  if (p.id.includes(':opening:bands-')) return { ...p, shapes: [] };
  if (!p.id.endsWith(':wall') && !p.id.endsWith(':gable')) return p;
  return {
    ...p,
    shapes: p.shapes.map((shape) => {
      if (shape.material !== 'hutBrick') return shape;
      if (shape.kind === 'box' && shape.size.x < 0.3)
        return { ...shape, material: 'platformWeatheredWood', color: oak };
      return { ...shape, color: white, material: 'hutPlaster' };
    }),
  };
}

type Face = (u: number, z: number) => ReturnType<typeof point>;
function beams(at: Face) {
  return (a: number, b: number, c: number, d: number, w = 0.16) => {
    const k = w / 2 / Math.hypot(c - a, d - b),
      u = (b - d) * k,
      v = (c - a) * k;
    return surface(
      [at(a + u, b + v), at(c + u, d + v), at(c - u, d - v), at(a - u, b - v)],
      oak,
      'platformWeatheredWood',
    );
  };
}

function front(s: number) {
  const beam = beams((u, z) => point(u - 4.5, s * 4.045, z));
  return [
    ...[0.48, 3.01, 3.54, 6.1, 6.55, 9.12].map((z) => beam(-3.45, z, 3.45, z)),
    ...[-1, 1].flatMap((i) => [
      beam(i * 1.14, 0.42, i * 1.14, 9.12),
      beam(i * 3.2, 3.62, i * 2.83, 6.04),
      beam(i * 1.19, 6.62, i * 1.8, 9.05),
      beam(i * 3.22, 6.62, i * 2.72, 9.05),
      beam(i * 2.98, 9.21, i * 0.12, 10.96),
    ]),
    beam(0, 9.12, 0, 11.06),
  ];
}

function endFrame(at: Face, w: number, floors: number) {
  const beam = beams(at);
  return [
    ...Array.from({ length: floors + 1 }, (_, i) =>
      beam(-w, 0.48 + i * 2.91, w, 0.48 + i * 2.91),
    ),
    ...[-w + 0.1, -0.88, 0.88, w - 0.1].map((u) =>
      beam(u, 0.4, u, 0.48 + floors * 2.91),
    ),
    ...Array.from({ length: floors }, (_, i) => {
      const z = 0.48 + i * 2.91;
      return [-1, 1].flatMap((s) => [
        beam(s * 0.82, z, s * -0.82, z + 2.91),
        beam(s * (w - 0.2), z, s * 2.32, z + 2.91),
      ]);
    }).flat(),
  ];
}

function timberWork() {
  return [
    ...[-1, 1].flatMap(front),
    ...endFrame((u, z) => point(-8.04, u, z), 4, 3),
    ...endFrame((u, z) => point(-0.965, u, z), 4, 3).filter((face) =>
      face.points.every((p) => p.z > 6),
    ),
    ...endFrame((u, z) => point(10.84, u, z + 0.38), 3.4, 1),
    ...[-1, 1].map((s) =>
      box(
        -1,
        s * 3.44 - 0.06,
        4.08,
        11.8,
        0.12,
        0.19,
        oak,
        'platformWeatheredWood',
      ),
    ),
  ];
}
