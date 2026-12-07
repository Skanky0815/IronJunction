import { point } from './modular/assembly';
import type { Part, Vec3 } from './modular/assembly';
import {
  signalPart,
  SEMAPHORE_PIVOTS,
  SEMAPHORE_LAMP,
} from './semaphore-model';
import type { SemaphoreAspect } from './semaphore-model';
import {
  groundSignalAngle,
  GROUND_SIGNAL_DURATION,
} from './ground-signal-motion';
export const SEMAPHORE_LOWER_DELAY = 0.2;
export const SEMAPHORE_DURATION =
  Math.round((GROUND_SIGNAL_DURATION + SEMAPHORE_LOWER_DELAY) * 100) / 100;
export function semaphoreArmAngles(
  arms: 1 | 2,
  aspect: SemaphoreAspect,
  elapsed: number | null,
) {
  const target = [
    aspect === 'halt' ? 0 : Math.PI / 4,
    aspect === 'diverging' ? Math.PI / 4 : Math.PI / 2,
  ];
  const from =
    aspect === 'halt' ? [Math.PI / 4, Math.PI / 4] : [0, Math.PI / 2];
  return target.slice(0, arms).map((angle, i) => {
    if (elapsed === null) return angle;
    const delay = aspect === 'diverging' && i === 1 ? SEMAPHORE_LOWER_DELAY : 0;
    return groundSignalAngle(from[i], angle, Math.max(0, elapsed - delay));
  });
}
export function semaphoreMovingParts(angles: number[]): Part[] {
  return angles.flatMap((angle, i) => [
    signalPart(`arm-${i + 1}`, armShapes(SEMAPHORE_PIVOTS[i], angle), {
      pivot: point(0, 0.24, SEMAPHORE_PIVOTS[i]),
      tip: rotated(1.78, 0, SEMAPHORE_PIVOTS[i], angle, 0.24),
    }),
    signalPart(
      `spectacle-${i + 1}`,
      spectacleShapes(SEMAPHORE_PIVOTS[i], angle, i),
    ),
  ]);
}
function rotated(
  x: number,
  z: number,
  height: number,
  angle: number,
  y = 0.31,
): Vec3 {
  return point(
    x * Math.cos(angle) - z * Math.sin(angle),
    y,
    height + x * Math.sin(angle) + z * Math.cos(angle),
  );
}
function armShapes(height: number, angle: number): Part['shapes'] {
  return [
    ...armRails(height, angle),
    ...armWebs(height, angle),
    ...endDiscShapes(height, angle),
    disc(height, angle, 0, 0, 0.12, 0x53594e, 0.325),
    disc(height, angle, 0, 0, 0.047, 0xc0b7a0, 0.33),
  ];
}
function endDiscShapes(height: number, angle: number): Part['shapes'] {
  return [
    ...endDiscRim(height, angle),
    disc(height, angle, 1.78, 0, 0.225, 0xe6e0d0, 0.315),
    ...Array.from({ length: 10 }, (_, i) =>
      disc(
        height,
        angle,
        1.78 + 0.15 * Math.cos((i * Math.PI) / 5),
        0.15 * Math.sin((i * Math.PI) / 5),
        0.017,
        0x777d6b,
        0.32,
      ),
    ),
  ];
}
function endDiscRim(height: number, angle: number): Part['shapes'] {
  const rim = (radius: number, i: number) =>
    rotated(
      1.78 + radius * Math.cos((i * Math.PI) / 12),
      radius * Math.sin((i * Math.PI) / 12),
      height,
      angle,
      0.315,
    );
  return Array.from({ length: 24 }, (_, i) => ({
    kind: 'surface' as const,
    color: 0x9d4435,
    points: [
      rim(0.275, i),
      rim(0.275, i + 1),
      rim(0.225, i + 1),
      rim(0.225, i),
    ],
  }));
}
function armWebs(height: number, angle: number): Part['shapes'] {
  return Array.from({ length: 9 }, (_, i) =>
    armRectangle(
      height,
      angle,
      0.08 + i * 0.185,
      -0.105,
      0.043,
      0.21,
      0xe5dfcf,
    ),
  );
}
function armRails(height: number, angle: number): Part['shapes'] {
  return [-1, 1].flatMap((side) => [
    armRectangle(
      height,
      angle,
      -0.08,
      side * 0.13 - 0.027,
      1.655,
      0.054,
      0x9d4435,
    ),
    armRectangle(
      height,
      angle,
      0.03,
      side * 0.105 - 0.012,
      1.545,
      0.024,
      0xe5dfcf,
    ),
  ]);
}
function armRectangle(
  height: number,
  angle: number,
  x: number,
  z: number,
  width: number,
  depth: number,
  color: number,
): Part['shapes'][number] {
  return {
    kind: 'surface',
    color,
    points: [
      [x, z],
      [x + width, z],
      [x + width, z + depth],
      [x, z + depth],
    ].map(([px, pz]) => rotated(px, pz, height, angle)),
  };
}
function disc(
  height: number,
  angle: number,
  x: number,
  z: number,
  radius: number,
  color: number,
  y = 0.32,
): Part['shapes'][number] {
  return {
    kind: 'surface',
    color,
    points: Array.from({ length: 24 }, (_, i) =>
      rotated(
        x + radius * Math.cos((i * Math.PI) / 12),
        z + radius * Math.sin((i * Math.PI) / 12),
        height,
        angle,
        y,
      ),
    ),
  };
}
function spectacleShapes(
  height: number,
  angle: number,
  index: number,
): Part['shapes'] {
  const red: [number, number] = [SEMAPHORE_LAMP.x, SEMAPHORE_LAMP.z];
  const clear: [number, number] = [
    (red[0] + red[1]) / Math.SQRT2,
    (red[1] - red[0]) / Math.SQRT2,
  ];
  return [
    lensLink(height, angle, [0, 0], red),
    lensLink(height, angle, red, clear),
    lensLink(height, angle, clear, [0, 0]),
    disc(height, angle, ...red, 0.134, 0x353d33, 0.325),
    disc(height, angle, ...red, 0.101, 0x99977d, 0.328),
    lens(height, angle, red, index === 0 ? 0xa64b3a : 0x303a30, index === 0),
    disc(height, angle, ...clear, 0.134, 0x353d33, 0.325),
    disc(height, angle, ...clear, 0.101, 0x99977d, 0.328),
    lens(height, angle, clear, index === 0 ? 0x567b54 : 0xd2a03c, true),
  ];
}
function lens(
  height: number,
  angle: number,
  at: [number, number],
  color: number,
  glass: boolean,
): Part['shapes'][number] {
  const p = rotated(at[0], at[1], 0, angle),
    lit =
      glass &&
      Math.hypot(p.x - SEMAPHORE_LAMP.x, p.z - SEMAPHORE_LAMP.z) < 0.04;
  return {
    ...disc(height, angle, ...at, 0.087, color, 0.33),
    material: lit ? ('lampGlass' as const) : undefined,
  };
}
function lensLink(
  height: number,
  angle: number,
  a: [number, number],
  b: [number, number],
): Part['shapes'][number] {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const dx = (-(b[1] - a[1]) * 0.035) / length,
    dz = ((b[0] - a[0]) * 0.035) / length;
  return {
    kind: 'surface',
    color: 0x454c3f,
    points: [
      [a[0] + dx, a[1] + dz],
      [b[0] + dx, b[1] + dz],
      [b[0] - dx, b[1] - dz],
      [a[0] - dx, a[1] - dz],
    ].map(([x, z]) => rotated(x, z, height, angle, 0.32)),
  };
}
