import { Y } from './layout';
import type { TerrainLayout } from '../../rendering/terrain/terrain-weights';
import type { Point, Network } from '../../shared/types';
type Belt = {
  areas: TerrainLayout['areas'];
  paths: TerrainLayout['paths'];
  trees: Point[];
};
export const cottages = [-2020, -1440, 1840, 2540, 2880];
export const species = ['maple', 'birch', 'beech', 'oak'] as const;
function southernOffset(x: number) {
  const u = Math.min(1, Math.max(0, (x - 1200) / 470));
  return (Y.falkenried - 13) * u * u * (3 - 2 * u);
}
const lane = (x: number, side: number) =>
  side * (66 + 10 * Math.sin(x / 84) + 4 * Math.cos(x / 37)) +
  (side > 0 ? southernOffset(x) : 0);
const farEdge = (x: number, side: number) =>
  side * 154 + (side > 0 ? 0.57 * southernOffset(x) : 0);
const path = (points: Point[], width = 3.6) => ({
  kind: 'track' as const,
  width,
  points,
});

function verge(x: number, side: number, outer: boolean) {
  if (!outer) return side < 0 ? -32 : 73 + southernOffset(x) * 0.63;
  if (side > 0) return 29 + southernOffset(x) + 4 * Math.sin(x / 41);
  const distance = Math.min(...cottages.map((c) => Math.abs(x - c)));
  const margin = Math.min(1, Math.max(0, (85 - distance) / 50));
  return -26 - 19 * margin * margin * (3 - 2 * margin);
}

function plot(
  a: number,
  b: number,
  side: number,
  far: boolean,
  outer: boolean,
) {
  const edge = (x: number, back: boolean) => {
    const y = lane(x, side);
    if (far)
      return back
        ? farEdge(x, side) + side * 6 * Math.cos(x / 58)
        : y + 5 * side;
    if (back) return y - 5 * side;
    const edgeY = verge(x, side, outer);
    return side < 0 ? Math.max(edgeY, y + 15) : edgeY;
  };
  const points = Array.from({ length: 10 }, (_, i) => a + ((b - a) * i) / 9);
  return [
    ...points.map((x) => ({ x, y: edge(x, false) })),
    ...points.reverse().map((x) => ({ x, y: edge(x, true) })),
  ];
}

function copse(belt: Belt, a: number, b: number, side: number, far: boolean) {
  const center = (a + b) / 2;
  const depth = far ? 35 : 13;
  const count = far ? 56 : 24;
  const axis = (x: number) => lane(x, side) + side * (far ? 45 : -24);
  const spot = (angle: number, r: number) => {
    const f =
      r * (0.88 + 0.09 * Math.sin(3 * angle + a) + 0.08 * Math.sin(5 * angle));
    const x = center + (Math.cos(angle) * f * (b - a)) / 2;
    const y = axis(x) + depth * f * Math.sin(angle);
    return {
      x,
      y: side * Math.max(side > 0 ? 26 + southernOffset(x) : 26, Math.abs(y)),
    };
  };
  belt.areas.push({
    kind: 'forest',
    strength: 0.52,
    outline: Array.from({ length: 20 }, (_, i) => spot((i * Math.PI) / 10, 1)),
  });
  for (let j = 0; j < count; j++)
    belt.trees.push(spot(j * 2.4 + a, Math.sqrt((j + 0.25) / count)));
}

function parcels(
  belt: Belt,
  x: number,
  next: number,
  side: number,
  i: number,
  outer: boolean,
) {
  for (const far of [false, true]) {
    if (!far && !outer && side > 0) continue;
    const forest =
      outer &&
      (far || side > 0 || !cottages.some((c) => c > x - 60 && c < next + 60)) &&
      (i + (far ? 1 : 0)) % (x < 0 ? 3 : 4) === 0;
    if (forest) copse(belt, x + 7, next - 7, side, far);
    else
      belt.areas.push({
        kind: 'field',
        strength: 0.59 + 0.12 * ((i + (far ? 2 : 0)) % 4),
        outline: plot(x + 6, next - 6, side, far, outer),
      });
  }
}
function countryside(belt: Belt, start: number, end: number, side: number) {
  const road: Point[] = [];
  for (let x = start; x <= end; x += 8) road.push({ x, y: lane(x, side) });
  belt.paths.push(path(road, 4.2));
  for (let x = start, i = 0; x < end - 55; i++) {
    const next = Math.min(end, x + 107 + 32 * Math.sin(i * 3.7 + side));
    const outer = next < -1170 || x > 1650;
    const split = x + 3;
    belt.paths.push(
      path(
        [
          { x: split, y: verge(split, side, outer) },
          { x, y: lane(x, side) },
          { x: x - 3, y: farEdge(x, side) - side * 5 },
        ],
        3,
      ),
    );
    parcels(belt, x, next, side, i, outer);
    if (outer)
      for (let k = 14; k < next - x - 9; k += 17) {
        const u = x + k;
        belt.trees.push({
          x: u,
          y: lane(u, side) + side * (4 + 0.8 * Math.cos(u)),
        });
      }
    x = next;
  }
}

export function lineBelt(n: Network) {
  const belt: Belt = { areas: [], paths: [], trees: [] };
  const west = n.nodes.p1w.point.x + 12,
    east = n.nodes.p1e.point.x - 12;
  for (const side of [-1, 1]) {
    countryside(belt, west, side < 0 ? -249 : -903, side);
    countryside(belt, side < 0 ? 762 : 912, east, side);
  }
  serviceRoads(belt, west, east);
  branchMeadows(belt, east);
  return { ...belt, west, east };
}
function serviceRoads(belt: Belt, west: number, east: number) {
  for (const [a, b] of [
    [west, -785],
    [1485, east],
  ])
    belt.paths.push(
      path(
        [
          { x: a, y: -17 },
          { x: b, y: -17 },
        ],
        3,
      ),
    );
  for (const x of cottages) {
    belt.paths.push(
      path([
        { x: x - 32, y: -17 },
        { x: x - 32, y: lane(x - 32, -1) },
      ]),
    );
    for (const dx of [-28, -9, 10, 27]) belt.trees.push({ x: x + dx, y: -22 });
  }
}

const middle = (x: number) => (Y.p2 + Y.falkenried) / 2 + 5 * Math.sin(x / 71);
function branchMeadows(belt: Belt, end: number) {
  const road: Point[] = [];
  for (let x = 1490; x < end; x += 9) {
    const t = Math.min(1, (x - 1490) / 124);
    road.push({ x, y: 31 + (middle(x) - 31) * t });
  }
  belt.paths.push(path(road, 2.7));
  for (let x = 1650, i = 0; x < end - 55; x += 137, i++) {
    const right = Math.min(x + 129, end);
    branchPlots(belt, x, right, i);
    belt.paths.push(
      path(
        [
          { x: x - 4, y: Y.p2 + 18 },
          { x: x - 4, y: Y.falkenried - 18 },
        ],
        2.4,
      ),
    );
    for (let j = 0; j < 5; j++)
      belt.trees.push({
        x: x + 13 + j * 7,
        y: middle(x + 13 + j * 7) + (i % 2 ? 1 : -1) * 3.5,
      });
  }
}

function branchPlots(belt: Belt, x: number, right: number, i: number) {
  for (const side of [-1, 1]) {
    const points = Array.from(
      { length: 9 },
      (_, j) => x + ((right - x) * j) / 8,
    );
    const edge = side < 0 ? Y.p2 + 19 : Y.falkenried - 19;
    belt.areas.push({
      kind: 'field',
      strength: 0.54 + 0.07 * ((i + side + 2) % 4),
      outline: [
        ...points.map((x) => ({ x, y: middle(x) + side * 4 })),
        ...points.reverse().map((x) => ({ x, y: edge + 2 * Math.cos(x / 36) })),
      ],
    });
  }
}
