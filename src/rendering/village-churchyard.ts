import { point } from './modular/assembly';
import type { Part, Vec3 } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { CHURCH, villageChurchParts } from './village-church';

type Shape = Part['shapes'][number];
const WALL = 0xece8dc;
const COPING = 0xd8d2c2;
const GRANITE = 0x8f8b82;
const MOUND = 0x56683f;
const IRON = 0x34483e;
const GRAVEL = 0xb4a581;

export const CHURCHYARD = {
  west: -22,
  east: 22,
  north: -18,
  south: 16,
  wall: { height: 1.7, thickness: 0.45 },
  gate: 2.4,
  gateWidth: 2.6,
};
const Y = CHURCHYARD;

function wallRun(x0: number, y0: number, x1: number, y1: number): Shape[] {
  const t = Y.wall.thickness,
    h = Y.wall.height,
    w = Math.abs(x1 - x0) || t,
    d = Math.abs(y1 - y0) || t,
    x = Math.min(x0, x1) - (x0 === x1 ? t / 2 : 0),
    y = Math.min(y0, y1) - (y0 === y1 ? t / 2 : 0);
  return [
    box(x, y, 0, w, d, h, WALL, 'hutPlaster'),
    box(x - 0.06, y - 0.06, h, w + 0.12, d + 0.12, 0.12, COPING, 'hutPlaster'),
  ];
}

function enclosure(): Shape[] {
  const { west: w, east: e, north: n, south: s, gate, gateWidth } = Y,
    left = gate - gateWidth / 2 - 0.35,
    right = gate + gateWidth / 2 + 0.35;
  return [
    ...wallRun(w, n, e, n),
    ...wallRun(w, n, w, s),
    ...wallRun(e, n, e, s),
    ...wallRun(w, s, left, s),
    ...wallRun(right, s, e, s),
  ];
}

function gatePiers(): Shape[] {
  const { gate, gateWidth, south } = Y;
  return [-1, 1].flatMap((side) => {
    const x = gate + side * (gateWidth / 2 + 0.35);
    return [
      box(x - 0.35, south - 0.35, 0, 0.7, 0.7, 2.2, WALL, 'hutPlaster'),
      box(x - 0.42, south - 0.42, 2.2, 0.84, 0.84, 0.14, COPING, 'hutPlaster'),
    ];
  });
}

const iron = (a: Vec3, b: Vec3, r: number) =>
  tube(a, b, r, IRON, 'platformIron');

function gateLeaves(): Shape[] {
  const { gate, gateWidth, south } = Y,
    left = gate - gateWidth / 2;
  return [
    ...Array.from({ length: 11 }, (_, i) => {
      const x = left + 0.1 + (i * (gateWidth - 0.2)) / 10,
        top = 1.55 + 0.12 * Math.cos(((x - gate) / gateWidth) * Math.PI);
      return iron(point(x, south, 0.1), point(x, south, top), 0.02);
    }),
    ...[0.35, 1.3].map((z) =>
      iron(point(left, south, z), point(left + gateWidth, south, z), 0.025),
    ),
  ];
}

const path = (x: number, y: number, w: number, d: number): Shape => ({
  ...box(x, y, 0.008, w, d, 0.012, GRAVEL, 'platformGravel'),
  underlay: true,
});

function paths(): Shape[] {
  const tower = CHURCH.tower;
  return [
    path(
      Y.gate - 0.9,
      CHURCH.transept.half,
      1.8,
      Y.south - CHURCH.transept.half,
    ),
    path(tower.x0 - 3, 9.6, Y.gate - tower.x0 + 3.9, 1.8),
    path(tower.x0 - 3, -1, 1.8, 12.4),
    path(tower.x0 - 3, -1, 3, 2),
  ];
}

function graveMarker(x: number, y: number, k: number): Shape[] {
  if (k % 3 === 0)
    return [box(x - 0.32, y - 1.05, 0, 0.64, 0.14, 0.85, GRANITE, 'stone')];
  if (k % 3 === 1)
    return [
      iron(point(x, y - 1, 0), point(x, y - 1, 1.1), 0.035),
      iron(point(x - 0.3, y - 1, 0.8), point(x + 0.3, y - 1, 0.8), 0.03),
    ];
  return [
    box(x - 0.5, y - 1, 0, 1, 2, 0.08, GRANITE, 'stone'),
    box(x - 0.28, y - 1.1, 0, 0.56, 0.12, 0.7, 0xa29d92, 'stone'),
  ];
}

function graveShapes(x: number, y: number, k: number): Shape[] {
  return [
    box(x - 0.45, y - 0.9, 0, 0.9, 1.8, 0.16, MOUND, 'flower'),
    ...graveMarker(x, y, k),
  ];
}

const clearOfChurch = (x: number, y: number) =>
  x < CHURCH.tower.x0 - 4 ||
  x > 13 ||
  y < -CHURCH.transept.half - 2.5 ||
  (y > CHURCH.transept.half + 1.5 && Math.abs(x - Y.gate) > 2);

function graves(): Shape[] {
  const shapes: Shape[] = [];
  let k = 0;
  for (let y = Y.north + 2.2; y < Y.south - 1.5; y += 3.2)
    for (let x = Y.west + 1.8; x < Y.east - 1; x += 1.9) {
      k++;
      if (!clearOfChurch(x, y) || (k * 7) % 5 === 0) continue;
      if (x > CHURCH.tower.x0 - 4.5 && x < CHURCH.tower.x0 - 1.5) continue;
      shapes.push(...graveShapes(x, y, k));
    }
  return shapes;
}

export function churchyardParts(): Part[] {
  const [root, ...church] = villageChurchParts();
  return [
    root,
    ...church,
    {
      id: 'house:churchyard',
      parent: 'house',
      origin: point(),
      anchors: { gate: point(Y.gate, Y.south, 0) },
      shapes: [
        ...enclosure(),
        ...gatePiers(),
        ...gateLeaves(),
        ...paths(),
        ...graves(),
      ],
    },
  ];
}
