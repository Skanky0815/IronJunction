import { point } from './modular/assembly';
import type { Part, Vec3 } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
import { ridgeTile, tiledSlope } from './village-roof';

type Shape = Part['shapes'][number];
const PLASTER = 0xece0b8;
const PLINTH = 0x7d8288;
const BAND = 0xf4efe0;
const FRAME = 0x5a3a28;
const PANE = 0x2f3a3c;
const BRICK = 0xa2654b;

const FRONT = 3.6;
export const BAKERY = {
  gable: { x0: -7, x1: 0.5, back: -7.4, eave: 6.2, ridge: 10.7, hip: 9.4 },
  wing: { x0: 0.5, x1: 7, back: -4.4, eave: 5.6, ridge: 8.8 },
  band: 3.25,
  door: 5.6,
};
const B = BAKERY;
const MID = (B.gable.x0 + B.gable.x1) / 2;
export const BAKERY_SIGN = {
  text: 'BÄCKEREI · KONDITOREI',
  x: MID,
  z: 2.85,
  width: 6.6,
};

function mass(x0: number, x1: number, back: number, eave: number): Shape[] {
  const w = x1 - x0,
    d = FRONT - back;
  return [
    box(x0, back, 0, w, d, 0.6, PLINTH, 'platformStone'),
    box(x0, back, 0.6, w, d, eave - 0.6, PLASTER, 'hutPlaster'),
    box(
      x0 - 0.06,
      back - 0.06,
      B.band,
      w + 0.12,
      d + 0.12,
      0.16,
      BAND,
      'hutPlaster',
    ),
  ];
}

const plaster = (points: Vec3[]) => surface(points, PLASTER, 'hutPlaster');

function gables(): Shape[] {
  const g = B.gable,
    w = B.wing,
    hipHalf = ((g.ridge - g.hip) / (g.ridge - g.eave)) * ((g.x1 - g.x0) / 2);
  return [
    plaster([
      point(g.x0, FRONT, g.eave),
      point(g.x1, FRONT, g.eave),
      point(MID + hipHalf, FRONT, g.hip),
      point(MID - hipHalf, FRONT, g.hip),
    ]),
    plaster([
      point(g.x0, g.back, g.eave),
      point(g.x1, g.back, g.eave),
      point(MID, g.back, g.ridge),
    ]),
    plaster([
      point(w.x1, w.back, w.eave),
      point(w.x1, FRONT, w.eave),
      point(w.x1, (FRONT + w.back) / 2, w.ridge),
    ]),
  ];
}

function gableRoof(): Shape[] {
  const g = B.gable,
    over = 0.4,
    front = FRONT + over,
    back = g.back - over,
    recede = FRONT - 1.3,
    t = (g.hip - g.eave) / (g.ridge - g.eave);
  return [-1, 1].flatMap((s) => {
    const ex = MID + s * ((g.x1 - g.x0) / 2 + over),
      hx = ex + (MID - ex) * t,
      eave = (y: number) => point(ex, y, g.eave - 0.3),
      hip = (y: number) => point(hx, y, g.hip),
      top = (y: number) => point(MID, y, g.ridge);
    return [
      ...tiledSlope([eave(back), eave(front)], [hip(back), hip(front)], 10),
      ...tiledSlope([hip(back), hip(front)], [top(back), top(recede)], 4),
      surface(
        [hip(front), top(recede), point(MID, front, g.hip)],
        0xa5553c,
        'hutRoof',
      ),
    ];
  });
}

function valleyX(z: number) {
  const g = B.gable,
    eaveX = g.x1 + 0.4,
    rise = (g.ridge - (g.eave - 0.3)) / (eaveX - MID);
  return eaveX - (z - (g.eave - 0.3)) / rise;
}

function wingRoof(): Shape[] {
  const w = B.wing,
    y = (FRONT + w.back) / 2,
    x1 = w.x1 + 0.4,
    ridgeX = valleyX(w.ridge);
  return [
    ...[FRONT + 0.4, w.back - 0.4].flatMap((edge) =>
      tiledSlope(
        [point(w.x0, edge, w.eave - 0.3), point(x1, edge, w.eave - 0.3)],
        [point(ridgeX, y, w.ridge), point(x1, y, w.ridge)],
        10,
      ),
    ),
    ridgeTile(point(ridgeX, y, w.ridge), point(x1, y, w.ridge)),
    ridgeTile(
      point(MID, B.gable.back - 0.4, B.gable.ridge),
      point(MID, FRONT - 1.3, B.gable.ridge),
    ),
  ];
}

function window(x: number, z: number, [w, h]: number[], s = 1): Shape[] {
  const y = s > 0 ? FRONT : B.gable.back - 0.05,
    face = (o: number, d: number) => (s > 0 ? y + o : y - o - d);
  return [
    box(
      x - w / 2 - 0.08,
      face(0, 0.05),
      z - 0.08,
      w + 0.16,
      0.05,
      h + 0.16,
      FRAME,
      'platformWood',
    ),
    box(x - w / 2, face(0.03, 0.03), z, w, 0.03, h, PANE),
    box(x - 0.03, face(0.05, 0.02), z, 0.06, 0.02, h, FRAME, 'platformWood'),
    box(
      x - w / 2 - 0.12,
      face(0, 0.16),
      z - 0.14,
      w + 0.24,
      0.16,
      0.06,
      BAND,
      'hutPlaster',
    ),
  ];
}

function windows(): Shape[] {
  const g = (xs: number[], z: number, size: number[], s = 1) =>
    xs.flatMap((x) => window(x, z, size, s));
  return [
    ...g([MID - 1.95, MID + 1.95], 1, [1.5, 1.5]),
    ...g([MID - 1.95, MID + 1.95], 3.9, [1, 1.3]),
    ...window(MID, 6.8, [0.9, 1]),
    ...g([2.2, 3.6], 1.2, [0.7, 1.1]),
    ...g([2.2, 3.6, B.door], 3.9, [0.8, 1]),
    ...g([MID - 1.95, MID + 1.95], 1.2, [0.9, 1.2], -1),
    ...g([MID - 1.95, MID + 1.95], 3.9, [0.9, 1.2], -1),
    box(B.door - 0.55, FRONT, 0.15, 1.1, 0.06, 2.2, FRAME, 'platformWood'),
    box(B.door - 0.7, FRONT, 0, 1.4, 0.45, 0.15, 0xb5a180, 'platformStone'),
  ];
}

function ovenChimney(): Shape[] {
  const x = 3.2,
    y = -6.4,
    top = 13,
    corner = (dx: number, dy: number): Vec3 => point(x + dx, y + dy, top + 0.2);
  return [
    box(x - 0.55, y - 0.55, 0, 1.1, 1.1, top, BRICK, 'hutBrick'),
    box(x - 0.65, y - 0.65, top - 0.6, 1.3, 1.3, 0.2, 0x8f5a44, 'hutBrick'),
    ...[-0.5, 0.5].flatMap((dx) =>
      [-0.5, 0.5].map((dy) =>
        tube(
          corner(dx, dy),
          point(x + dx, y + dy, top + 1.4),
          0.03,
          0x34483e,
          'platformIron',
        ),
      ),
    ),
    tube(
      point(x - 0.5, y - 0.5, top + 1.4),
      point(x + 0.5, y + 0.5, top + 1.4),
      0.03,
      0x34483e,
      'platformIron',
    ),
    box(MID - 0.3, -2.3, B.gable.ridge - 0.6, 0.6, 0.6, 1.3, BRICK, 'hutBrick'),
  ];
}

function signBoard(): Shape {
  const { x, z, width } = BAKERY_SIGN;
  return box(
    x - width / 2,
    FRONT,
    z - 0.22,
    width,
    0.05,
    0.44,
    0xf2ede0,
    'hutPlaster',
  );
}

export function villageBakeryParts(): Part[] {
  const g = B.gable,
    w = B.wing;
  return [
    { id: 'house', origin: point(), shapes: [] },
    {
      id: 'house:bakery',
      parent: 'house',
      origin: point(),
      anchors: { door: point(B.door, FRONT, 0), chimney: point(3.2, -6.4, 13) },
      shapes: [
        ...mass(g.x0, g.x1, g.back, g.eave),
        ...mass(w.x0, w.x1, w.back, w.eave),
        ...gables(),
        ...gableRoof(),
        ...wingRoof(),
        ...windows(),
        ...ovenChimney(),
        signBoard(),
      ],
    },
  ];
}
