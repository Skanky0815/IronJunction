import { placeAssembly, point } from '../modular/assembly';
import type { Assembly, Box, Part } from '../modular/assembly';
import { TRACK_GAUGE } from '../../simulation/trackwork';

export const SLEEPER = {
  length: 2.7,
  width: 0.26,
  height: 0.16,
  pairGap: 0.035,
  spacing: 0.65,
  gauge: TRACK_GAUGE,
} as const;

const box = (
  x: number,
  y: number,
  z: number,
  width: number,
  length: number,
  height: number,
  color: number,
  material?: Box['material'],
): Box => ({
  kind: 'box',
  from: point(x, y, z),
  size: point(width, length, height),
  color,
  material,
});

function fastening(y: number, sliding: boolean): Part['shapes'] {
  return [
    box(-0.1, y - 0.23, 0.14, 0.2, 0.46, 0.018, 0x544e43, 'iron'),
    ...(sliding ? [] : [-1, 1]).flatMap((edge) => [
      box(
        -0.042,
        y + edge * 0.19 - 0.028,
        0.158,
        0.084,
        0.056,
        0.018,
        0x4c4940,
        'iron',
      ),
      box(
        -0.027,
        y + edge * 0.19 - 0.022,
        0.176,
        0.054,
        0.044,
        0.035,
        0x696052,
        'iron',
      ),
    ]),
  ];
}

export function sleeperTimber(
  id: string,
  x: number,
  low = -SLEEPER.length / 2,
  high = SLEEPER.length / 2,
  seats: number[] = [-SLEEPER.gauge / 2, SLEEPER.gauge / 2],
  sliding = false,
): Part {
  return {
    id,
    origin: point(x),
    shapes: [
      box(
        -SLEEPER.width / 2,
        low,
        0,
        SLEEPER.width,
        high - low,
        SLEEPER.height,
        0x736855,
        'platformWeatheredWood',
      ),
      ...seats.flatMap((y) => fastening(y, sliding)),
      ...woodChecks(low, high),
    ],
    anchors: railAnchors(seats),
  };
}

function woodChecks(low: number, high: number): Box[] {
  return [
    box(-0.067, low, 0.14, 0.008, 0.31, 0.001, 0x514b3d),
    box(0.061, high - 0.32, 0.14, 0.006, 0.32, 0.001, 0x554d40),
    box(0.024, (low + high) / 2 - 0.215, 0.14, 0.005, 0.43, 0.001, 0x625746),
  ];
}

export function sleeperAssembly(double = false): Assembly {
  const offset = (SLEEPER.width + SLEEPER.pairGap) / 2;
  return {
    id: double ? 'double-sleeper' : 'wooden-sleeper',
    parts: double
      ? [sleeperTimber('timber-a', -offset), sleeperTimber('timber-b', offset)]
      : [sleeperTimber('timber-a', 0)],
  };
}

export function sleeperParts(double = false, yaw = 0) {
  return placeAssembly(
    {
      id: 'sleeper',
      parts: [
        { id: 'root', origin: point(), yaw, shapes: [] },
        ...sleeperAssembly(double).parts.map((p) => ({ ...p, parent: 'root' })),
      ],
    },
    {},
  );
}

function railAnchors(seats: number[]): Part['anchors'] {
  return {
    ...Object.fromEntries(
      seats.map((y, i) => [`rail-${i}`, point(0, y, 0.158)]),
    ),
    leftRail: point(0, seats[0], 0.158),
    rightRail: point(0, seats[seats.length - 1], 0.158),
  };
}
