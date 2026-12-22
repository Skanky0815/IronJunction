import { point } from './modular/assembly';
import { box, surface } from './platform-primitives';
import {
  flatWagonPart as part,
  FLAT_BLACK as iron,
  type FlatWagonSpec,
} from './flat-wagon-spec';
import { flatWagonFrame } from './flat-wagon-frame';
import { bay349Body } from './bay349';
import { bavarianBrakeCab } from './bay356';

const signs = [-1, 1];
export function bay351Parts(s: FlatWagonSpec) {
  return [
    ...flatWagonFrame(s),
    ...bay349Body('bay351').map((p) => ({
      ...p,
      origin: point(p.origin.x - s.bodyShift, p.origin.y, p.origin.z),
    })),
    ...signs.map((side) =>
      part(
        'bay351:truss:' + side,
        truss(s.axleBase / 2),
        point(0, side * (s.halfWidth - 0.12)),
      ),
    ),
    ...bavarianBrakeCab(s),
  ];
}
function truss(axle: number) {
  return [
    box(-0.74, -0.021, 0.596, 1.48, 0.042, 0.076, iron),
    ...signs.flatMap((d) => [
      box(d * 0.7 - 0.04, -0.042, 0.608, 0.08, 0.084, 0.393, iron),
      box(d * 0.7 - 0.09, -0.05, 0.587, 0.18, 0.1, 0.105, 0x44483e),
      ...diagonal(d * 0.74, d * (axle - 0.47)),
    ]),
  ];
}
function diagonal(start: number, end: number) {
  const corners = [
    point(start, -0.02, 0.596),
    point(start, 0.02, 0.596),
    point(start, 0.02, 0.672),
    point(start, -0.02, 0.672),
  ];
  const upper = corners.map((p) => point(end, p.y, p.z + 0.406));
  return corners.map((p, i) => {
    const next = (i + 1) % 4;
    return surface([p, corners[next], upper[next], upper[i]], iron);
  });
}
