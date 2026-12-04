import { point } from './modular/assembly';
import type { Part, Vec3 } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
import { beltPoint as at } from './quarry-conveyor-layout';
import type { Belt, ConveyorConnection } from './quarry-conveyor-layout';
import { conveyorCover } from './quarry-conveyor-cover';
export function quarryConveyor(
  id: string,
  from: Vec3,
  to: Vec3,
  width = 0.85,
  supportBase = 0,
  connection: ConveyorConnection = {},
): Part {
  const b: Belt = {
    from: connection.visibleFrom ?? from,
    to: connection.visibleTo ?? to,
    width,
    supportBase,
    legs: connection.legs ?? [0.2, 0.55, 0.87],
    coverFrom: connection.visibleFrom ? 0 : 0.06,
    coverTo: connection.visibleTo ? 1 : 0.94,
  };
  return {
    id: `quarry:plant:conveyor:${id}`,
    parent: 'quarry',
    origin: point(),
    anchors: { intake: from, discharge: to },
    shapes: [
      ...belt(b, id === 'distributor'),
      ...legs(b),
      ...conveyorCover(b, id !== 'distributor', id !== 'lift'),
    ],
  };
}
function belt(b: Belt, exposed: boolean) {
  const w = b.width / 2;
  return [
    surface(
      [at(b, 0, -w), at(b, 1, -w), at(b, 1, w), at(b, 0, w)],
      0x393b34,
      'coal',
    ),
    ...[0, 1]
      .filter((t) => (t === 0 ? b.coverFrom !== 0 : b.coverTo !== 1))
      .map((t) =>
        tube(
          at(b, t, -w - 0.08, -0.05),
          at(b, t, w + 0.08, -0.05),
          0.11,
          0x34362f,
        ),
      ),
    ...(exposed ? beltCleats(b) : []),
  ];
}
function legs(b: Belt) {
  return b.legs.flatMap((t) =>
    [-1, 1].flatMap((side) => {
      const p = at(b, t, side * (b.width / 2 + 0.1), -0.72);
      return [
        box(
          p.x - 0.07,
          p.y - 0.07,
          b.supportBase,
          0.14,
          0.14,
          p.z - b.supportBase,
          0x625746,
          'iron',
        ),
        box(
          p.x - 0.22,
          p.y - 0.22,
          b.supportBase,
          0.44,
          0.44,
          0.12,
          0xa16b50,
          b.supportBase ? 'iron' : 'hutBrick',
        ),
      ];
    }),
  );
}

function beltCleats(b: Belt) {
  const count = Math.ceil(
      Math.hypot(b.to.x - b.from.x, b.to.y - b.from.y) / 0.55,
    ),
    w = b.width / 2;
  return Array.from({ length: count }, (_, i) =>
    tube(
      at(b, i / count, -w, 0.015),
      at(b, i / count, w, 0.015),
      0.012,
      0x686458,
    ),
  );
}
