import { point } from './modular/assembly';
import type { Part } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
import type { Point, Quay } from '../shared/types';
import { CRANE_SPAN } from './harbour-crane-model';

export const QUAY_LEVEL = 0.46;
export const WATER_LEVEL = -2.2;
export const BASIN_DEPTH = 70;
export const NORTH_QUAY_LENGTH = 200;
export const WATER_REACH = 4500;
export const QUAY_HEAD = 10;
export const CRANE_OFFSET = 1.5 + CRANE_SPAN / 2;
const STONE = 0x9c9584;
const WALL = 0x857e6e;
export const COBBLE = 0x8e8d80;
const IRON = 0x3a3f3a;
const WATER = 0x51666a;
const BOLLARD_STEP = 20;
const LAND_MARGIN = 1.5;

const part = (id: string, shapes: Part['shapes']): Part => ({
  id: `quay:${id}`,
  origin: point(),
  anchors: {},
  shapes,
});
const stone = (
  x: number,
  y: number,
  z: number,
  w: number,
  d: number,
  h: number,
  color = WALL,
) => box(x, y, z, w, d, h, color, 'platformStone');

export type QuayStrip = { west: number; east: number; edge: number };

export const localQuay = (q: Quay): QuayStrip => ({
  west: 0,
  east: q.length,
  edge: 0,
});

export function quayLocal(q: Quay, p: Point): Point {
  const dx = p.x - q.start.x,
    dy = p.y - q.start.y,
    c = Math.cos(q.angle),
    s = Math.sin(q.angle);
  return { x: dx * c + dy * s, y: -dx * s + dy * c };
}

export function quayWorld(q: Quay, p: Point): Point {
  const c = Math.cos(q.angle),
    s = Math.sin(q.angle);
  return { x: q.start.x + p.x * c - p.y * s, y: q.start.y + p.x * s + p.y * c };
}

export const quayLand = (q: QuayStrip) =>
  q.edge - CRANE_OFFSET - CRANE_SPAN / 2 - LAND_MARGIN;

function paving(q: QuayStrip) {
  const land = quayLand(q),
    width = q.east - q.west;
  return [
    box(
      q.west,
      land,
      0,
      width,
      q.edge - 0.6 - land,
      QUAY_LEVEL,
      COBBLE,
      'paving',
    ),
    stone(q.west, land - 0.25, 0, width, 0.25, QUAY_LEVEL + 0.05, STONE),
  ];
}

function quayWall(q: QuayStrip) {
  const width = q.east - q.west,
    top = QUAY_LEVEL + 0.18;
  return [
    stone(q.west, q.edge - 0.6, WATER_LEVEL, width, 0.6, top - WATER_LEVEL),
    stone(q.west, q.edge - 0.7, top, width, 0.85, 0.22, STONE),
    box(
      q.west,
      q.edge + 0.01,
      WATER_LEVEL,
      width,
      0.02,
      0.5,
      0x4d5049,
      'platformStone',
    ),
  ];
}

function basinWalls(q: QuayStrip) {
  const south = q.edge + BASIN_DEPTH,
    depth = -WATER_LEVEL;
  return [
    stone(q.west - 0.6, q.edge, WATER_LEVEL, 0.6, BASIN_DEPTH, depth),
    stone(q.east, q.edge, WATER_LEVEL, 0.6, BASIN_DEPTH, depth),
    stone(q.west - 0.6, south, WATER_LEVEL, q.east - q.west + 1.2, 0.6, depth),
  ];
}

function water(q: QuayStrip, width = BASIN_DEPTH) {
  const z = WATER_LEVEL,
    south = q.edge + width;
  return [
    surface(
      [
        point(q.west, q.edge, z),
        point(q.east, q.edge, z),
        point(q.east, south, z),
        point(q.west, south, z),
      ],
      WATER,
    ),
  ];
}

function craneRails(q: QuayStrip) {
  const water = q.edge - 1.5;
  return [water, water - CRANE_SPAN].map((y) =>
    box(
      q.west,
      y - 0.04,
      QUAY_LEVEL,
      q.east - q.west,
      0.08,
      0.04,
      IRON,
      'platformIron',
    ),
  );
}

function bollards(q: QuayStrip) {
  const count = Math.floor((q.east - q.west) / BOLLARD_STEP),
    z = QUAY_LEVEL + 0.4;
  return Array.from({ length: count }, (_, i) => {
    const x = q.west + BOLLARD_STEP * (i + 0.5),
      y = q.edge - 0.3;
    return [
      tube(point(x, y, z), point(x, y, z + 0.5), 0.17, IRON, 'platformIron'),
      tube(
        point(x, y, z + 0.5),
        point(x, y, z + 0.58),
        0.23,
        IRON,
        'platformIron',
      ),
    ];
  }).flat();
}

function openBasin(q: QuayStrip) {
  const corner = q.east + QUAY_HEAD;
  const reach = WATER_REACH;
  const width = NORTH_QUAY_LENGTH;
  const z = WATER_LEVEL;
  const channel = { ...q, east: corner };
  const sea = { west: corner, east: corner + reach, edge: -reach };
  return [
    part('basin', [stone(q.east, -0.6, z, corner - q.east, 0.6, -z)]),
    part('water', [
      ...water(channel, width),
      ...water({ west: -400, east: corner, edge: -reach }, reach - 56),
      ...water({ west: -140, east: corner, edge: width }, reach - width),
      ...water(sea, reach * 2),
    ]),
  ];
}

export function quayParts(q: QuayStrip, open = false): Part[] {
  return [
    part('paving', paving(q)),
    part('wall', quayWall(q)),
    ...(open
      ? openBasin(q)
      : [part('basin', basinWalls(q)), part('water', water(q))]),
    part('crane-rails', craneRails(q)),
    part('bollards', bollards(q)),
  ];
}
