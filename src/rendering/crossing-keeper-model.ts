import { point } from './modular/assembly';
import type { Part } from './modular/assembly';
import { box, surface } from './platform-primitives';
import { roofDrainage } from './building-tiled-roof';
import { keeperFacades } from './crossing-keeper-facades';

const roof = {
  halfLength: 2.2,
  halfDepth: 1.95,
  eave: 2.8,
  rise: 1.05,
  hip: false,
  yaw: 0,
};
const part = (id: string, shapes: Part['shapes']): Part => ({
  id: `keeper:${id}`,
  origin: point(),
  shapes,
});

export function crossingKeeperParts(): Part[] {
  return [
    part('foundation', [
      box(-2.04, -1.79, 0, 4.08, 3.58, 0.18, 0x777566, 'platformStone'),
    ]),
    part('walls', [box(-2, -1.75, 0.18, 4, 3.5, 2.62, 0xe7dfc8, 'hutPlaster')]),
    ...keeperFacades(),
    part('gables', gables()),
    part('roof', roofSheets()),
    part('drainage', roofDrainage(roof)),
    part('step', [
      box(-2.55, -0.5, 0, 0.55, 1, 0.14, 0x918a7a, 'platformStone'),
    ]),
    {
      ...part('wire-outlet', []),
      anchors: {
        wireOutlet: point(-1, 1.85, 0.15),
        entrance: point(-2.1, 0, 0.18),
        roofRidge: point(0, 0, 3.85),
      },
    },
  ];
}

function gables() {
  return [-1, 1].map((side) =>
    surface(
      [
        point(side * 2, -1.75, 2.8),
        point(side * 2, 1.75, 2.8),
        point(side * 2, 0, 3.85),
      ],
      0xe7dfc8,
      'hutPlaster',
    ),
  );
}

function roofSheets(): Part['shapes'] {
  return [
    ...[-1, 1].flatMap((side) => feltSlope(side)),
    ...[-1, 1].map((side) =>
      box(
        -2.2,
        side * 1.93 - 0.035,
        2.72,
        4.4,
        0.07,
        0.11,
        0x484437,
        'hutTimber',
      ),
    ),
  ];
}

const roofPoint = (side: number, x: number, y: number, lift = 0) =>
  point(x, side * y, 3.85 - (y * 1.05) / 1.95 + lift);

function roofPanel(
  side: number,
  x: number,
  end: number,
  width: number,
  lift: number,
  seam = false,
) {
  const p = (a: number, b: number) => roofPoint(side, a, b, lift);
  return surface(
    [p(x, 0), p(end, 0), p(end, width), p(x, width)],
    seam ? 0x535b55 : 0x737973,
    seam ? undefined : 'roofingFelt',
  );
}

function feltSlope(side: number) {
  return [
    roofPanel(side, -2.2, 2.2, 1.95, 0),
    ...[-1.45, -0.7, 0.05, 0.8, 1.55].map((x) =>
      roofPanel(side, x, x + 0.018, 1.95, 0.009, true),
    ),
    roofPanel(side, -2.2, 2.2, 0.08, 0.014),
    ...[-2.2, 2.2].map((x) => roofEdge(side, x)),
  ];
}

function roofEdge(side: number, x: number) {
  const p = (y: number) => roofPoint(side, x, y);
  return surface(
    [p(0), p(1.95), { ...p(1.95), z: 2.69 }, { ...p(0), z: 3.74 }],
    0x494639,
    'hutTimber',
  );
}
