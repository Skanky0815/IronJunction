import { point } from './modular/assembly';
import { tube } from './platform-primitives';
import { ccPart } from './cc-spec';
import type { CcCell } from './cc-spec';

export function ccHandrails(
  cells: CcCell[],
  side: number,
  extra = 0,
  front = 7.7,
) {
  const doors = cells.filter((c) => !c.abort);
  const spans = [
    [-8.49 - extra, doors[0].x - 0.425],
    ...doors.map((c, i) => [
      c.x + 0.425,
      doors[i + 1] ? doors[i + 1].x - 0.425 : front + extra,
    ]),
  ];
  return ccPart(
    'horizontal-handrails:' + side,
    spans.filter(([a, b]) => b > a).flatMap(([a, b]) => railSpan(a, b, side)),
  );
}

function railSpan(a: number, b: number, side: number) {
  const y = side * 1.54,
    z = 1.96,
    color = 0x252a27;
  return [
    tube(point(a, y, z), point(b, y, z), 0.018, color),
    ...[a + 0.04, b - 0.04].map((x) =>
      tube(point(x, side * 1.445, z), point(x, y, z), 0.018, color),
    ),
  ];
}
