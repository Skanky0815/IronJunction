import { distantGlassParts } from './distant-signal-glasses';
import { point } from './modular/assembly';
import type { Part } from './modular/assembly';
import { signalPart } from './semaphore-model';
import { surface, tube } from './platform-primitives';
import {
  DISTANT_CENTER,
  DISTANT_RADIUS,
  DISTANT_DISC_Y,
} from './distant-signal-model';
import { groundSignalAngle } from './ground-signal-motion';

export function distantFold(clear: boolean, elapsed: number | null) {
  const target = clear ? Math.PI / 2 : 0;
  return elapsed === null
    ? target
    : groundSignalAngle(clear ? 0 : Math.PI / 2, target, elapsed);
}
export function distantMovingParts(angle: number): Part[] {
  return [
    signalPart('folding-disc', [
      surface(
        circle(DISTANT_RADIUS)
          .reverse()
          .map((p) => folded(p.x, 0, p.z, angle)),
        0x485044,
      ),
      ...discEdge(angle),
      ...discRing(angle, DISTANT_RADIUS, 0.55, 0xf6f3e9),
      ...discRing(angle, 0.55, 0.525, 0x2e352c),
      surface(
        circle(0.525).map((p) => folded(p.x, 0.035, p.z, angle)),
        0xe9b83b,
        'stationPaint',
      ),
    ]),
    signalPart('folding-linkage', linkage(angle)),
    ...distantGlassParts(angle),
  ];
}
function folded(x: number, y: number, z: number, angle: number) {
  return point(
    x,
    DISTANT_DISC_Y + y * Math.cos(angle) - z * Math.sin(angle),
    DISTANT_CENTER + y * Math.sin(angle) + z * Math.cos(angle),
  );
}
const circle = (r: number) =>
  Array.from({ length: 48 }, (_, i) =>
    point(
      r * Math.cos((i * Math.PI) / 24),
      0,
      r * Math.sin((i * Math.PI) / 24),
    ),
  );
function discRing(angle: number, outer: number, inner: number, color: number) {
  const a = circle(outer),
    b = circle(inner);
  return a.map((p, i) =>
    surface(
      [p, a[(i + 1) % 48], b[(i + 1) % 48], b[i]].map((v) =>
        folded(v.x, 0.035, v.z, angle),
      ),
      color,
      'stationPaint',
    ),
  );
}
function discEdge(angle: number) {
  const edge = circle(DISTANT_RADIUS);
  return edge.map((p, i) => {
    const q = edge[(i + 1) % 48];
    return surface(
      [
        folded(p.x, 0, p.z, angle),
        folded(q.x, 0, q.z, angle),
        folded(q.x, 0.035, q.z, angle),
        folded(p.x, 0.035, p.z, angle),
      ],
      0x75796a,
    );
  });
}
function linkage(angle: number) {
  const crank = point(
    0.18,
    -0.22 - 0.3 * Math.sin(angle),
    DISTANT_CENTER - 0.3 * Math.cos(angle),
  );
  return [
    tube(point(0.18, -0.22, 0.8), crank, 0.017, 0x777e6c),
    tube(crank, point(0.18, -0.22, DISTANT_CENTER), 0.026, 0x4a5344),
  ];
}
