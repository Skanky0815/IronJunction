import { semaphoreHandedness } from './semaphore-handedness';
import type { WingSide } from './semaphore-handedness';
import { point, placeAssembly, transform } from './modular/assembly';
import type { Part, Box, Vec3 } from './modular/assembly';
export type SemaphoreAspect = 'halt' | 'proceed' | 'diverging';
export const semaphoreAspect = (aspect: string): SemaphoreAspect =>
  aspect === 'halt' ? 'halt' : aspect === 'diverging' ? 'diverging' : 'proceed';
export const SEMAPHORE_PIVOTS = [8.6, 6.65];
export const SEMAPHORE_LAMP = { x: 0.35, z: -0.24 };
const BLACK = 0x292d29,
  WHITE = 0xe7e2d4;
export const signalBox = (
  from: Vec3,
  size: Vec3,
  color: number,
  material?: Box['material'],
): Box => ({ kind: 'box', from, size, color, material });
export const signalPart = (
  id: string,
  shapes: Part['shapes'],
  anchors?: Part['anchors'],
): Part => ({ id, origin: point(), shapes, anchors });
export const turnSignalParts = (
  parts: Part[],
  yaw: number,
  wingSide: WingSide = 1,
) =>
  placeAssembly(
    { id: 'main-signal-draft', parts: semaphoreHandedness(parts, wingSide) },
    {},
  ).map((p) => ({
    ...p,
    angle: p.angle + yaw,
    position: transform(p.position, point(), yaw),
  }));
export function semaphoreStructure(arms: 1 | 2): Part[] {
  return [
    foundationPart(),
    signalPart('lattice-mast', mastShapes(), {
      upperPivot: point(0, 0.2, SEMAPHORE_PIVOTS[0]),
      lowerPivot: point(0, 0.2, SEMAPHORE_PIVOTS[1]),
    }),
    signalPart('climbing-pole', ladderShapes(), {
      base: point(0, -0.27, 0.3),
      top: point(0, -0.27, 8.55),
    }),
    signalPart('mast-cap', mastCapShapes()),
    signalPart('drive-box', driveShapes(arms)),
    signalPart('number-plate', [
      signalBox(point(-0.25, 0.23, 1.35), point(0.5, 0.045, 0.27), WHITE),
    ]),
    ...SEMAPHORE_PIVOTS.slice(0, arms).map((z, i) =>
      signalPart(`lantern-${i + 1}`, lanternShapes(z)),
    ),
  ];
}
function foundationPart() {
  return signalPart(
    'foundation',
    [
      signalBox(
        point(-0.4, -0.36, 0),
        point(0.8, 0.72, 0.16),
        0x938e7d,
        'stone',
      ),
      signalBox(point(-0.28, -0.24, 0.16), point(0.56, 0.48, 0.09), BLACK),
    ],
    { ground: point() },
  );
}
function mastShapes(): Part['shapes'] {
  const shapes: Part['shapes'] = [];
  for (let i = 0; i < 9; i++) {
    const z = 0.25 + i * 0.98,
      width = 0.19 - i * 0.011,
      color = i % 2 ? BLACK : WHITE,
      height = Math.min(0.98, 8.7 - z);
    shapes.push(...mastSegment(z, width, height, color));
  }

  return shapes;
}
function mastSegment(
  z: number,
  width: number,
  height: number,
  color: number,
): Part['shapes'] {
  return [
    ...[-1, 1].map((side) =>
      signalBox(
        point(side * width - 0.022, -0.09, z),
        point(0.044, 0.18, height),
        color,
      ),
    ),
    signalBox(
      point(-width, 0.085, z + height - 0.06),
      point(width * 2, 0.025, 0.032),
      color,
    ),
    brace(-width, width, 0.095, z + 0.07, z + height - 0.07, color),
    brace(width, -width, 0.095, z + 0.07, z + height - 0.07, color),
    brace(width, -width, -0.095, z + 0.07, z + height - 0.07, color),
  ];
}
function mastCapShapes(): Part['shapes'] {
  const base = [
    point(-0.14, -0.12, 8.7),
    point(0.14, -0.12, 8.7),
    point(0.14, 0.12, 8.7),
    point(-0.14, 0.12, 8.7),
  ];
  const tip = base.map((p) => point(p.x / 14, p.y / 12, 8.92));
  return [
    ...base.map((p, i) => ({
      kind: 'surface' as const,
      color: 0xeee9db,
      points: [p, base[(i + 1) % 4], tip[(i + 1) % 4], tip[i]],
    })),
    { kind: 'surface', color: 0xf0ebdf, points: tip },
  ];
}
function brace(
  x1: number,
  x2: number,
  y: number,
  z1: number,
  z2: number,
  color: number,
): Part['shapes'][number] {
  return {
    kind: 'surface',
    color,
    points: [
      point(x1, y, z1),
      point(x2, y, z2),
      point(x2 + 0.024, y, z2),
      point(x1 + 0.024, y, z1),
    ],
  };
}
function ladderShapes(): Part['shapes'] {
  return [
    signalBox(point(-0.014, -0.285, 0.3), point(0.028, 0.028, 8.25), 0x454b41),
    ...Array.from({ length: 30 }, (_, i) => {
      const left = i % 2 === 0,
        z = 0.43 + i * 0.275;
      return signalBox(
        point(left ? -0.135 : 0, -0.285, z),
        point(0.135, 0.025, 0.02),
        0x777b6d,
      );
    }),
    ...[1.2, 4.2, 7.6].map((z) =>
      signalBox(point(-0.018, -0.27, z), point(0.036, 0.17, 0.025), 0x30362e),
    ),
  ];
}
function driveShapes(arms: number): Part['shapes'] {
  return [
    signalBox(point(-0.18, -0.43, 0.3), point(0.36, 0.22, 0.5), 0x3f463d),
    signalBox(point(-0.15, -0.435, 0.34), point(0.3, 0.025, 0.4), 0x596052),
    signalBox(point(0.07, -0.46, 0.48), point(0.04, 0.025, 0.13), 0xb2ac94),
    ...Array.from({ length: arms }, (_, i) =>
      signalBox(
        point(-0.065 + i * 0.13, -0.18, 0.88),
        point(0.017, 0.02, SEMAPHORE_PIVOTS[i] - 1.25),
        0x666d5e,
      ),
    ),
    ...[-1, 1].map((x) =>
      signalBox(
        point(x * 0.24 - 0.025, -0.19, 0.25),
        point(0.05, 0.05, 0.065),
        0xc0b89f,
      ),
    ),
  ];
}
function lanternShapes(z: number): Part['shapes'] {
  const x = SEMAPHORE_LAMP.x,
    center = z + SEMAPHORE_LAMP.z;
  return [
    signalBox(
      point(x - 0.11, -0.01, center - 0.15),
      point(0.22, 0.27, 0.3),
      0x292f28,
    ),
    signalBox(
      point(x - 0.14, -0.04, center + 0.15),
      point(0.28, 0.33, 0.045),
      0x42483d,
    ),
    signalBox(point(0.02, 0.03, center - 0.19), point(x, 0.09, 0.04), 0x42483d),
  ];
}
