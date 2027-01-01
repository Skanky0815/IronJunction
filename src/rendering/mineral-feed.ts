import { point as p, type PlacedPart } from './modular/assembly';
import { rockOf, variation } from './bulk-surface';
import { quarryConveyor } from './quarry-conveyor-model';
import { beltPoint } from './quarry-conveyor-layout';
import { box, surface } from './platform-primitives';

const belt = {
  from: p(9.8, 3.12, 1.02),
  to: p(0, 3.12, 5.92),
  width: 0.91,
  supportBase: 0,
  legs: [0.08, 0.42, 0.79],
};
const structure = quarryConveyor(
  'distributor',
  belt.from,
  belt.to,
  belt.width,
  0,
  { legs: belt.legs },
).shapes;
type Kind = 'limestone' | 'gravel';

const supports = belt.legs.flatMap((u) =>
  [-1, 1].map((side) => {
    const at = beltPoint(belt, u, side * (belt.width / 2 + 0.1));
    return box(
      at.x - 0.07,
      at.y - 0.07,
      at.z - 0.73,
      0.14,
      0.14,
      0.72,
      0x625746,
      'iron',
    );
  }),
);
function intake(kind: Kind) {
  const rock = rockOf(kind);
  const corner = (i: number) =>
    p(i === 1 || i === 2 ? 11.2 : 9.55, i < 2 ? 2.16 : 4.08, 1.36);
  return [
    ...structure,
    ...supports,
    box(9.49, 2.2, 0.98, 0.12, 1.84, 0.39, 0x634936, 'timber'),
    box(9.55, 2.16, 0, 1.65, 1.92, 1.36, 0x966948, 'hutBrick'),
    ...[2.12, 4.04].map((y) =>
      box(9.47, y, 1.33, 1.81, 0.1, 0.48, 0x634936, 'timber'),
    ),
    box(11.18, 2.12, 1.33, 0.1, 2.02, 0.48, 0x634936, 'timber'),
    ...[0, 1, 2, 3].map((i) =>
      surface(
        [corner(i), corner((i + 1) % 4), p(10.47, 3.16, 1.93)],
        rock.color,
        rock.material,
      ),
    ),
  ];
}
function stones(kind: Kind) {
  const rock = rockOf(kind);
  return Array.from({ length: 5 }, (_, seed) => {
    const rows = [-0.36, -0.17, 0.06, 0.2, 0.36].map((x, i) => {
      const h =
        i === 0 || i === 4 ? 0.035 : 0.15 + 0.16 * variation(seed * 5 + i);
      return [
        p(x, -0.4, -x * 0.5 + 0.014),
        p(x, -0.18, -x * 0.5 + h),
        p(x, 0.1, -x * 0.5 + h * (0.62 + variation(seed + 15 + i) * 0.45)),
        p(x, 0.39, -x * 0.5 + 0.02),
      ];
    });
    return rows
      .slice(1)
      .flatMap((b, i) =>
        b
          .slice(1)
          .map((_, j) =>
            surface(
              [rows[i][j], b[j], b[j + 1], rows[i][j + 1]],
              rock.color,
              rock.material,
            ),
          ),
      );
  });
}
const feed = { limestone: intake('limestone'), gravel: intake('gravel') };
const loads = { limestone: stones('limestone'), gravel: stones('gravel') };
export function mineralFeed(
  kind: Kind,
  time: number,
  active: boolean,
): PlacedPart[] {
  const parts: PlacedPart[] = [
    {
      id: 'mineral-feed',
      position: p(),
      origin: p(),
      angle: 0,
      shapes: feed[kind],
    },
  ];
  if (!active) return parts;
  for (let i = 0; i < 15; i++) {
    const u = (i / 15 + time * 0.14) % 1;
    const position = beltPoint(belt, u * 1.07, 0, 0.01);
    position.z -= Math.max(0, (u - 0.93) / 0.07) ** 2 * 1.17;
    parts.push({
      id: 'belt-load:' + i,
      position,
      angle: 0,
      origin: p(),
      shapes: loads[kind][i % 5],
    });
  }
  return parts;
}
