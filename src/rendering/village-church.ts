import { point } from './modular/assembly';
import type { Part, Vec3 } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
import {
  archDoor,
  archWindow,
  clockFace,
  face,
  roundWindow,
} from './village-church-openings';
import type { Face } from './village-church-openings';
import { ROOF_TILES as TILE, ridgeTile, tiledSlope } from './village-roof';

type Shape = Part['shapes'][number];
const FIELDSTONE = 0x8f877a;
const PLASTER = 0xe3d3a0;
const IRON = 0x34483e;

export const CHURCH = {
  nave: { x0: -9, x1: 8, half: 4.5 },
  tower: { x0: -14, x1: -9, half: 2.5, eave: 15, apex: 19.5 },
  transept: { x0: 1, x1: 8, half: 9 },
  eave: 6.5,
  ridge: 11.5,
  choir: [
    [8, 3.5],
    [9.6, 3.5],
    [11, 0],
    [9.6, -3.5],
    [8, -3.5],
  ] as [number, number][],
};
const C = CHURCH;

function naveRoof(): Shape[] {
  const { x0, x1, half } = C.nave,
    eave = C.eave - 0.35,
    y = half + 0.45;
  return [
    ...[-1, 1].flatMap((s) =>
      tiledSlope(
        [point(x0 - 0.2, s * y, eave), point(x1, s * y, eave)],
        [point(x0 - 0.2, 0, C.ridge), point(x1, 0, C.ridge)],
      ),
    ),
    ridgeTile(point(x0 - 0.2, 0, C.ridge), point(x1, 0, C.ridge)),
  ];
}

function transeptRoof(): Shape[] {
  const { x0, x1, half } = C.transept,
    mid = (x0 + x1) / 2,
    eave = C.eave - 0.35,
    y = half + 0.35;
  return [
    ...[x0 - 0.45, x1 + 0.45].flatMap((x) =>
      tiledSlope(
        [point(x, -y, eave), point(x, y, eave)],
        [point(mid, -y, C.ridge), point(mid, y, C.ridge)],
      ),
    ),
    ridgeTile(point(mid, -y, C.ridge), point(mid, y, C.ridge)),
  ];
}

function choirRoof(): Shape[] {
  const top = point(9.4, 0, C.ridge - 1.6),
    eave = C.eave - 0.4,
    rim = C.choir.map(([x, y]) => point(x, y * 1.12, eave));
  return [
    ...rim
      .slice(0, -1)
      .map((p, i) => surface([p, rim[i + 1], top], TILE[i % 2], 'hutRoof')),
    surface([rim[0], top, point(8, 0, C.ridge - 1.6)], TILE[0], 'hutRoof'),
    surface([rim[4], point(8, 0, C.ridge - 1.6), top], TILE[1], 'hutRoof'),
  ];
}

function gable(
  x: number | null,
  y: number | null,
  half: number,
  color: number,
) {
  const base = (s: number) =>
    x !== null ? point(x, s * half, C.eave) : point(s * half, y!, C.eave);
  const apex = x !== null ? point(x, 0, C.ridge) : point(0, y!, C.ridge);
  const material = color === PLASTER ? 'hutPlaster' : 'stone';
  return surface([base(-1), base(1), apex], color, material);
}

function transeptGable(s: number): Shape {
  const { x0, x1, half } = C.transept,
    mid = (x0 + x1) / 2;
  return surface(
    [
      point(x0, s * half, C.eave),
      point(x1, s * half, C.eave),
      point(mid, s * half, C.ridge),
    ],
    PLASTER,
    'hutPlaster',
  );
}

const stoneBox = (x: number, y: number, z: number, [w, d, h]: number[]) =>
  box(x, y, z, w, d, h, FIELDSTONE, 'stone');
const plasterBox = (
  x: number,
  y: number,
  z: number,
  [w, d, h]: number[],
  color = PLASTER,
) => box(x, y, z, w, d, h, color, 'hutPlaster');

function towerWalls(): Shape[] {
  const w = C.tower,
    width = w.x1 - w.x0;
  return [
    stoneBox(w.x0, -w.half, 0, [width, 2 * w.half, 3]),
    plasterBox(w.x0, -w.half, 3, [width, 2 * w.half, w.eave - 3]),
    plasterBox(
      w.x0 - 0.12,
      -w.half - 0.12,
      w.eave - 0.4,
      [width + 0.24, 2 * w.half + 0.24, 0.3],
      0xd4c290,
    ),
  ];
}

function walls(): Shape[] {
  const { nave: n, transept: t } = C,
    width = t.x1 - t.x0;
  return [
    stoneBox(n.x0, -n.half, 0, [n.x1 - n.x0, 2 * n.half, C.eave]),
    stoneBox(t.x0 - 0.06, -t.half - 0.06, 0, [
      width + 0.12,
      2 * t.half + 0.12,
      0.8,
    ]),
    plasterBox(t.x0, -t.half, 0.8, [width, 2 * t.half, C.eave - 0.8]),
    ...towerWalls(),
    gable(n.x0, null, n.half, FIELDSTONE),
    gable(n.x1, null, n.half, FIELDSTONE),
    transeptGable(-1),
    transeptGable(1),
    ...choirWalls(),
  ];
}

function choirWalls(): Shape[] {
  return C.choir.slice(0, -1).map(([x, y], i) => {
    const [qx, qy] = C.choir[i + 1];
    return surface(
      [
        point(x, y, 0),
        point(qx, qy, 0),
        point(qx, qy, C.eave),
        point(x, y, C.eave),
      ],
      FIELDSTONE,
      'stone',
    );
  });
}

function choirFaces(): Face[] {
  return [1, 2].map((i) => {
    const [x, y] = C.choir[i],
      [qx, qy] = C.choir[i + 1],
      len = Math.hypot(qx - x, qy - y),
      u: [number, number] = [(qx - x) / len, (qy - y) / len];
    return face((x + qx) / 2, (y + qy) / 2, u, [-u[1], u[0]]);
  });
}

function towerFaces(): Face[] {
  const { x0, x1, half } = C.tower,
    mid = (x0 + x1) / 2;
  return [
    face(x0, 0, [0, -1], [-1, 0]),
    face(mid, half, [1, 0], [0, 1]),
    face(mid, -half, [-1, 0], [0, -1]),
  ];
}

function towerCross(x: number, apex: number): Shape[] {
  const iron = (a: Vec3, b: Vec3, r: number) =>
    tube(a, b, r, IRON, 'platformIron');
  return [
    iron(point(x, 0, apex), point(x, 0, apex + 1.9), 0.05),
    iron(point(x, 0, apex + 1.4), point(x, 0, apex + 1.45), 0.5),
    iron(point(x, -0.45, apex + 1.45), point(x, 0.45, apex + 1.45), 0.04),
  ];
}

function towerRoof(): Shape[] {
  const { x0, x1, half, eave, apex } = C.tower,
    mid = (x0 + x1) / 2,
    o = half + 0.35,
    rim = [
      point(x0 - 0.35, -o, eave),
      point(x1 + 0.35, -o, eave),
      point(x1 + 0.35, o, eave),
      point(x0 - 0.35, o, eave),
    ],
    top = point(mid, 0, apex);
  return [
    ...rim.map((p, i) =>
      surface([p, rim[(i + 1) % 4], top], TILE[i % 2], 'hutRoof'),
    ),
    ...towerCross(mid, apex),
  ];
}

function towerOpenings(): Shape[] {
  const [west, south, north] = towerFaces();
  return [
    ...archDoor(west, 0, [1.5, 3]),
    ...[west, south, north].flatMap((f) => [
      ...archWindow(f, 0, 9.2, [0.9, 1.7]),
      ...clockFace(f, 12.7),
    ]),
    ...[south, north].flatMap((f) => archWindow(f, 0, 4.6, [0.5, 1.3])),
  ];
}

function bodyOpenings(): Shape[] {
  const { nave: n, transept: t } = C;
  const naveSides = [
    face(0, n.half, [1, 0], [0, 1]),
    face(0, -n.half, [-1, 0], [0, -1]),
  ];
  const south = face(0, t.half, [1, 0], [0, 1]),
    north = face(0, -t.half, [-1, 0], [0, -1]);
  return [
    ...naveSides.flatMap((f, i) =>
      [-6.5, -3].map((x) => archWindow(f, i ? -x : x, 2.6, [1.1, 2.8])).flat(),
    ),
    ...archDoor(south, 2.4, [1.3, 2.6]),
    ...[4.7, 6.7].flatMap((x) => archWindow(south, x, 1.6, [0.9, 3])),
    ...[-3.4, -5.6].flatMap((x) => archWindow(north, x, 1.6, [0.9, 3])),
    ...roundWindow(south, 4.5, 9, 0.5),
    ...roundWindow(north, -4.5, 9, 0.5),
    ...choirFaces().flatMap((f) => archWindow(f, 0, 2.4, [0.9, 2.6])),
  ];
}

export function villageChurchParts(): Part[] {
  return [
    { id: 'house', origin: point(), shapes: [] },
    {
      id: 'house:church',
      parent: 'house',
      origin: point(),
      anchors: {
        tower: point((C.tower.x0 + C.tower.x1) / 2, 0, C.tower.apex),
        portal: point(C.tower.x0, 0, 0),
      },
      shapes: [
        ...walls(),
        ...naveRoof(),
        ...transeptRoof(),
        ...choirRoof(),
        ...towerRoof(),
        ...towerOpenings(),
        ...bodyOpenings(),
      ],
    },
  ];
}
