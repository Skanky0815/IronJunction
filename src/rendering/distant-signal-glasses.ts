import { point } from './modular/assembly';
import type { Vec3 } from './modular/assembly';
import { signalPart } from './semaphore-model';
import { surface, tube } from './platform-primitives';
import { DISTANT_LAMPS, distantGlassPivot } from './distant-signal-model';

export function distantGlassParts(fold: number) {
  return DISTANT_LAMPS.map((lamp, i) => {
    const pivot = distantGlassPivot(lamp);
    const angle = fold / 2;
    const yellow = glassPoint(pivot, 0.12, -0.12, angle);
    const green = glassPoint(pivot, 0, -0.12 * Math.SQRT2, angle);
    return signalPart(
      `distant-glasses-${i + 1}`,
      [
        tube(pivot, yellow, 0.015, 0x68735f),
        tube(yellow, green, 0.015, 0x68735f),
        tube(green, pivot, 0.015, 0x68735f),
        ...glass(yellow, 0xe0b44a, near(yellow, lamp)),
        ...glass(green, 0x66865a, near(green, lamp)),
        pivotCap(pivot),
      ],
      { pivot, yellow, green },
    );
  });
}
function glassPoint(p: Vec3, x: number, z: number, angle: number) {
  return point(
    p.x + x * Math.cos(angle) - z * Math.sin(angle),
    p.y,
    p.z + x * Math.sin(angle) + z * Math.cos(angle),
  );
}
const near = (a: Vec3, b: Vec3) => Math.hypot(a.x - b.x, a.z - b.z) < 0.04;
function glass(p: Vec3, color: number, lit: boolean) {
  const disc = (r: number, y: number, c: number) =>
    surface(
      Array.from({ length: 24 }, (_, i) =>
        point(
          p.x + r * Math.cos((i * Math.PI) / 12),
          y,
          p.z + r * Math.sin((i * Math.PI) / 12),
        ),
      ),
      c,
    );
  return [
    disc(0.085, p.y, 0x74816c),
    disc(0.067, p.y + 0.004, 0x293329),
    {
      ...disc(0.055, p.y + 0.008, color),
      material: lit ? ('lampGlass' as const) : undefined,
    },
  ];
}

function pivotCap(p: Vec3) {
  return surface(
    Array.from({ length: 16 }, (_, i) =>
      point(
        p.x + 0.025 * Math.cos((i * Math.PI) / 8),
        p.y + 0.01,
        p.z + 0.025 * Math.sin((i * Math.PI) / 8),
      ),
    ),
    0xb4b399,
  );
}
