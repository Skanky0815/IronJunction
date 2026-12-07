import { openingBelt } from './town-house-belts';
import { townShopOpenings } from './town-house-shop';
import { point } from './modular/assembly';
import type { Part } from './modular/assembly';
import { box } from './platform-primitives';
import { townWindow, type TownOpening } from './town-house-windows';
import {
  townBays,
  townLevel,
  TOWN_BASE_HEIGHT,
  townStreetPaint,
  townHeight,
  townWidth,
  TOWN_PALETTES,
  type TownOptions,
} from './town-house-layout';
export function townWall(
  id: string,
  width: number,
  height: number,
  holes: TownOpening[],
  spec: TownOptions,
  parent = 'town',
  z = 0,
  base = 0,
): Part[] {
  const name = parent + ':' + id;
  return [
    {
      id: name,
      parent,
      origin: point(0, 0, z),
      shapes: facadeShapes(width, height, holes, spec, base),
    },
    ...holes.map((o, i) => townWindow(name, String(i), o, spec)),
  ];
}
function wallShapes(
  w: number,
  h: number,
  holes: TownOpening[],
  o: TownOptions,
  base: number,
) {
  const levels = [
    ...new Set([0, base, h, ...holes.flatMap((v) => [v.z, v.z + v.height])]),
  ].sort((a, b) => a - b);
  return levels
    .slice(1)
    .flatMap((top, i) => wallRow(w, levels[i], top, holes, o, base));
}
function wallRow(
  w: number,
  low: number,
  high: number,
  holes: TownOpening[],
  o: TownOptions,
  base: number,
) {
  const mid = (low + high) / 2;
  const edges = [
    -w / 2,
    ...holes
      .filter((v) => mid > v.z && mid < v.z + v.height)
      .sort((a, b) => a.x - b.x)
      .flatMap((v) => [v.x - v.width / 2, v.x + v.width / 2]),
    w / 2,
  ];
  return Array.from({ length: edges.length / 2 }, (_, i) =>
    wallPanel(edges[i * 2], edges[i * 2 + 1], low, high, o, mid < base),
  ).filter((s) => s.size.x > 0.001);
}
function wallPanel(
  left: number,
  right: number,
  low: number,
  high: number,
  o: TownOptions,
  cellar: boolean,
) {
  const c = TOWN_PALETTES[o.palette];
  return box(
    left,
    -0.25,
    low,
    right - left,
    0.25,
    high - low,
    cellar ? c.base : c.wall,
    cellar
      ? 'platformStone'
      : o.palette === 'brick'
        ? 'hutBrick'
        : 'townPlaster',
  );
}
export function townOpenings(
  o: TownOptions,
  front: boolean,
  side = false,
): TownOpening[] {
  const bays = side ? [-2.3, 0, 2.3] : townBays(o);
  const rooms = Array.from({ length: Number(o.floors) }, (_, floor) => {
    if (floor === 0 && front && o.use === 'shop')
      return townShopOpenings(townWidth(o), true, o.entrance === 'double');
    return bays.flatMap((x) => openingAt(o, x, floor, front));
  }).flat();
  return [
    ...rooms,
    ...(front && o.use === 'shop'
      ? []
      : cellarOpenings(bays.filter((x) => !front || x !== 0))),
  ];
}
export const cellarOpenings = (bays: number[]): TownOpening[] =>
  bays.map((x) => ({ x, z: 0.45, width: 0.72, height: 0.42, cellar: true }));
function openingAt(o: TownOptions, x: number, floor: number, front: boolean) {
  if (front && x === 0 && floor === 0)
    return [
      {
        x,
        z: 0.4,
        width: o.entrance === 'double' ? 1.7 : 1.25,
        height: 2.8,
        door: true,
        doubleDoor: o.entrance === 'double',
      },
    ];
  if (front && x === 0 && floor > 0 && o.bay.startsWith('balcony'))
    return [
      { x, z: townLevel(floor) - 0.15, width: 1.13, height: 2.5, door: true },
    ];
  if (front && x === 0 && floor > 0 && o.bay !== 'none') return [];
  return [
    {
      x,
      z: townLevel(floor) + 0.8,
      width: o.windows === 'narrow' ? 0.85 : 1.13,
      height: o.windows === 'narrow' ? 1.85 : 1.65,
    },
  ];
}
export function townFacades(o: TownOptions): Part[] {
  return [
    ['front', townWidth(o), 0, 4.2, 0, true, false],
    ['back', townWidth(o), 0, -4.2, Math.PI, false, false],
    ['east', 8.36, townWidth(o) / 2 - 0.015, 0, -Math.PI / 2, false, true],
    ['west', 8.36, -townWidth(o) / 2 + 0.015, 0, Math.PI / 2, false, true],
  ].flatMap(([id, width, x, y, angle, front, side]) => {
    const parts = townWall(
      String(id),
      Number(width),
      townHeight(o),
      o.form === 'row' && side
        ? []
        : townOpenings(o, Boolean(front), Boolean(side)),
      front
        ? townStreetPaint(o)
        : o.form === 'row' && side
          ? { ...o, palette: 'brick' }
          : o,
      'town',
      0,
      TOWN_BASE_HEIGHT,
    );
    parts[0].origin = point(Number(x), Number(y));
    parts[0].yaw = Number(angle);
    return parts;
  });
}

function facadeShapes(
  width: number,
  height: number,
  holes: TownOpening[],
  o: TownOptions,
  base: number,
) {
  return [
    ...wallShapes(width, height, holes, o, base),
    ...(base > 0
      ? openingBelt(
          width,
          base - 0.12,
          0.12,
          holes,
          TOWN_PALETTES[o.palette].base,
        )
      : []),
  ];
}
