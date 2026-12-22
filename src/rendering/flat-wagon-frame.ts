import { point } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { endFittings } from './goods-wagon-frame';
import {
  flatWagonPart as part,
  flatFrameEnd,
  FLAT_BLACK as black,
  type FlatWagonSpec,
} from './flat-wagon-spec';
export function flatWagonFrame(s: FlatWagonSpec, covered = false) {
  const end = flatFrameEnd(s, 1);
  const plain =
    s.variant === 'sax15' || s.variant === 'bay349' || s.variant === 'bay351';
  return [
    part(
      'frame',
      [-1, 1].flatMap((y) => beam(end, y * (s.halfWidth - 0.12))),
    ),
    part('crossbeams', crossbeams(s, end)),
    ...(plain ? [] : [bracing(s)]),
    ...[-1, 1].map((e) =>
      part(
        'end:' + e,
        endFittings(
          e,
          false,
          !(s.cab && e > 0),
          covered || (plain && (e < 0 || s.variant !== 'bay351'))
            ? { x: 0, y: 1.28 }
            : 'none',
        ),
        point(flatFrameEnd(s, e)),
      ),
    ),
  ];
}
function bracing(s: FlatWagonSpec) {
  return part(
    'bracing',
    [-1, 1].flatMap((side) => truss(s, side)),
  );
}
function beam(end: number, y: number) {
  return [
    box(-end, y - 0.04, 0.98, 2 * end, 0.08, 0.26, black),
    ...[0.97, 1.22].map((z) =>
      box(-end, y - 0.09, z, 2 * end, 0.18, 0.04, black),
    ),
  ];
}
function truss(s: FlatWagonSpec, side: number) {
  const x = s.axleBase / 2,
    y = side * 0.94,
    shift = s.shift;
  return [
    tube(point(-x - shift, y, 1.05), point(-0.7 - shift, y, 0.6), 0.024, black),
    tube(point(-0.7 - shift, y, 0.6), point(0.7 - shift, y, 0.6), 0.024, black),
    tube(point(0.7 - shift, y, 0.6), point(x - shift, y, 1.05), 0.024, black),
    ...[-0.7, 0.7].map((a) =>
      tube(point(a - shift, y, 0.6), point(a - shift, y, 1.1), 0.024, black),
    ),
  ];
}

function crossbeams(s: FlatWagonSpec, end: number) {
  return [-1, -0.5, 0, 0.5, 1].map((x) =>
    box(
      x * (end - 0.12) - 0.05,
      -s.halfWidth,
      1.04,
      0.1,
      s.halfWidth * 2,
      0.18,
      black,
    ),
  );
}
