import { steelDoorLeaf } from './steel-door-leaf';
import { steelPanel } from './short-wagon-steel';
import { point, type Part, type Vec3 } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
import type { BulkLoad } from './cargo-bed';
import { bulkCargo } from './cargo-loads';

export const sides = [-1, 1];
const brown = 0x984b3d,
  edge = 0x773b30,
  iron = 0x393d38;
export const floor = 1.3;
const ridge = 2.92;
export const halfBody = (kr: boolean) => (kr ? 2.6475 : 2.65);
export const wallTop = (kr: boolean) => (kr ? 2.38 : 2.6);
export const part = (
  id: string,
  shapes: Part['shapes'],
  origin = point(),
): Part => ({
  id: 'short:' + id,
  parent: 'short',
  origin,
  shapes,
});

export function shortHinge(side: number, d: number, open: number) {
  return {
    origin: point(d * 0.76, side * 1.5, floor),
    yaw: (-side * d * open * Math.PI) / 2,
  };
}

function door(kr: boolean, s: number, d: number, open: number) {
  const shapes = steelDoorLeaf(s, d, 0.76, wallTop(kr) - floor);
  return { ...part('door:' + s + ':' + d, shapes), ...shortHinge(s, d, open) };
}

export const endPivot = (kr: boolean, d: number) =>
  point(d * (halfBody(kr) + 0.022), 0, wallTop(kr));

function endWall(kr: boolean, d: number, open: number) {
  const h = wallTop(kr) - floor;
  const shapes = [
    box(-0.022, -1.445, -h - 0.08, 0.044, 2.89, h + 0.08, brown, 'coachPaint'),
    ...[-1.37, -0.46, 0.46, 1.37].map((y) =>
      box(d * 0.045 - 0.023, y - 0.034, -h, 0.046, 0.068, h, edge),
    ),
    ...[-h, -0.06].map((z) =>
      box(d * 0.048 - 0.025, -1.445, z, 0.05, 2.89, 0.06, edge),
    ),
  ];
  const origin = endPivot(kr, d);
  if (kr) {
    const top = point(0, 0, ridge - wallTop(kr));
    const gable = surface(
      [point(0, -d * 1.445), point(0, d * 1.445), top],
      brown,
      'coachPaint',
    );
    return part('end-wall:' + d, [...shapes, gable], origin);
  }
  const a = d * open * 0.92;
  return part(
    'end-wall:' + d,
    shapes.flatMap((b) => tiltedBox(b.from, b.size, a, b.color)),
    origin,
  );
}

function tiltedBox(p: Vec3, size: Vec3, a: number, color: number) {
  const at = (x: number, y: number, z: number) =>
    point(
      x * Math.cos(a) - z * Math.sin(a),
      y,
      x * Math.sin(a) + z * Math.cos(a),
    );
  const ring = (y: number) => [
    at(p.x, y, p.z),
    at(p.x + size.x, y, p.z),
    at(p.x + size.x, y, p.z + size.z),
    at(p.x, y, p.z + size.z),
  ];
  const near = ring(p.y),
    far = ring(p.y + size.y);
  return [
    surface(near, color, 'coachPaint'),
    surface([...far].reverse(), color, 'coachPaint'),
    ...near.map((v, i) => {
      const j = (i + 1) % 4;
      return surface([v, far[i], far[j], near[j]], color, 'coachPaint');
    }),
  ];
}

export const lidPivot = (i: number, s: number) =>
  point(i * 1.79, s * 0.04, ridge);
export const lidTravel = 1.48;
function lidPoint(s: number, open: number) {
  const a = -0.36 + open * lidTravel;
  return (x: number, r: number, z = 0) =>
    point(
      x,
      s * (r * Math.cos(a) - z * Math.sin(a)),
      r * Math.sin(a) + z * Math.cos(a),
    );
}
function lid(i: number, s: number, open: number) {
  const at = lidPoint(s, open);
  const sheet = (x: number, w: number, z: number, color: number) => {
    const pts = [
      at(x, 0, z),
      at(x + w, 0, z),
      at(x + w, 1.55, z),
      at(x, 1.55, z),
    ];
    return surface(s > 0 ? pts : pts.reverse(), color, 'coachPaint');
  };
  const shapes = [
    sheet(-0.895, 1.79, 0, 0x994c3c),
    ...[-0.85, 0, 0.85].map((x) => sheet(x - 0.027, 0.054, 0.016, edge)),
    tube(at(-0.89, 1.55), at(0.89, 1.55), 0.032, edge),
    ...[-0.56, 0.56].flatMap((x) => [
      tube(at(x - 0.09, 0), at(x + 0.09, 0), 0.044, iron),
      tube(at(x, 0, 0.03), at(x, 0.36, 0.03), 0.025, iron),
    ]),
    ...[-0.14, 0.14].map((x) =>
      tube(at(x, 1.35), at(x, 1.35, 0.09), 0.019, iron),
    ),
    tube(at(-0.14, 1.35, 0.09), at(0.14, 1.35, 0.09), 0.019, iron),
  ];
  return part('lid:' + s + ':' + i, shapes, lidPivot(i, s));
}

function roof(open: number) {
  return [
    part('ridge', [
      tube(point(-2.7, 0, ridge), point(2.7, 0, ridge), 0.048, iron),
    ]),
    ...sides.flatMap((s) => [-1, 0, 1].map((i) => lid(i, s, open))),
  ];
}

function cargo(kr: boolean, fill: number, load: BulkLoad) {
  if (!fill) return [];
  return bulkCargo(
    {
      halfLength: halfBody(kr) - 0.01,
      halfWidth: 1.395,
      floor,
      heapBase: kr ? 2.16 : 2.51,
      clamp: { x: 2.51, y: 1.27 },
    },
    load,
    fill,
    part,
  );
}

function trunnions() {
  return part(
    'trunnions',
    sides.flatMap((d) =>
      sides.map((s) =>
        tube(
          point(endPivot(false, d).x, s * 1.29, wallTop(false)),
          point(endPivot(false, d).x, s * 1.52, wallTop(false)),
          0.054,
          iron,
        ),
      ),
    ),
  );
}

export function wagonFloor(half: number) {
  return part('floor', [
    box(
      -half,
      -1.406,
      1.22,
      2 * half,
      2.812,
      0.08,
      0x766550,
      'wagonInteriorWood',
    ),
  ]);
}

export function shortBody(
  kr: boolean,
  fill: number,
  open: number,
  front: number,
  load: BulkLoad,
) {
  const half = halfBody(kr);
  return [
    wagonFloor(half),
    ...sides.flatMap((s) => [
      part('sill:' + s, [
        box(-0.76, s * 1.426 - 0.02, 1.22, 1.52, 0.04, 0.08, 0x743c30),
      ]),
      part(
        'side:' + s,
        sides.flatMap((d) => steelPanel(half, wallTop(kr), s, d)),
      ),
      ...sides.map((d) => door(kr, s, d, s > 0 && !fill ? open : 0)),
      endWall(kr, s, s < 0 && !fill ? front : 0),
    ]),
    ...(kr ? roof(open) : [trunnions()]),
    ...cargo(kr, fill, load),
  ];
}
