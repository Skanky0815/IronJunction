import { point, transform, type Vec3, type Part } from './modular/assembly';
import { box, tube, surface } from './platform-primitives';
import { wagonPart } from './goods-wagon-primitives';
import { beerDimensions } from '../shared/beer-wagon';
import { cabSide } from './g10-brake-cab';
const sides = [-1, 1],
  ivory = 0xfffbee,
  trim = 0xe6e3d6,
  iron = 0x252928;
function door(s: number, cab: boolean) {
  const y = s * 1.45;
  return [
    box(-0.51, s * 1.44 - 0.04, 1.34, 1.02, 0.08, 1.94, ivory, 'wagonWhite'),
    ...hinges(s, y, cab),
    ...handle(s),
  ];
}
function hinges(s: number, y: number, cab: boolean) {
  return [1.45, 2.28, 3.17].flatMap((z) => [
    box(0.31, y + s * 0.05 - 0.025, z, 0.28, 0.05, 0.058, cab ? trim : iron),
    tube(
      point(0.534, s * 1.51, z - 0.05),
      point(0.534, s * 1.51, z + 0.11),
      0.034,
      iron,
    ),
  ]);
}
function handle(s: number) {
  return [
    tube(
      point(-0.43, s * 1.54, 1.62),
      point(-0.43, s * 1.54, 2.32),
      0.025,
      iron,
    ),
    ...[1.65, 2.29].map((z) =>
      tube(point(-0.43, s * 1.47, z), point(-0.43, s * 1.54, z), 0.036, iron),
    ),
    box(-0.59, s * 1.495 - 0.035, 1.92, 0.21, 0.07, 0.07, iron),
  ];
}
export const beerStill = {
  wheel: 0,
  door: 0,
  side: 0,
  ice: 0,
  cab: 0,
  brake: 0,
};
export type BeerMotion = typeof beerStill;
export const iceTilt = (f: number) => f * Math.PI * 0.55;
export function iceWell() {
  return [
    box(-0.57, -0.46, 3.96, 1.14, 0.92, 0.012, 0x151b1c),
    ...sides.flatMap((k) => [
      box(k * 0.54 - 0.03, -0.46, 3.97, 0.06, 0.92, 0.06, iron),
      box(-0.51, k * 0.43 - 0.03, 3.97, 1.02, 0.06, 0.06, iron),
      tube(
        point(k * 0.42 - 0.08, 0.49, 4.055),
        point(k * 0.42 + 0.08, 0.49, 4.055),
        0.034,
        iron,
      ),
    ]),
  ];
}
function hatchAt(f: number) {
  const a = iceTilt(f);
  return (x: number, y: number, z: number) =>
    point(
      x,
      0.49 - y * Math.cos(a) + z * Math.sin(a),
      4.055 + y * Math.sin(a) + z * Math.cos(a),
    );
}
function iceLid(k: number, x: number, cab: boolean, f: number) {
  const c = cab ? 0x999b92 : 0x484e50,
    at = hatchAt(f);
  const ring = (z: number) => [
    at(-0.6, 0.98, z),
    at(0.6, 0.98, z),
    at(0.6, 0, z),
    at(-0.6, 0, z),
  ];
  const top = ring(0.025),
    bottom = ring(-0.025);
  const shapes = [
    surface(top, c),
    surface([...bottom].reverse(), iron),
    ...top.map((p, i) =>
      surface([p, bottom[i], bottom[(i + 1) % 4], top[(i + 1) % 4]], c),
    ),
    ...sides.flatMap((s) => [
      tube(at(s * 0.42, 0, 0.033), at(s * 0.42, 0.97, 0.033), 0.029, c),
      tube(at(s * 0.42, 0.97, 0.03), at(s * 0.42, 0.97, 0.105), 0.032, iron),
    ]),
  ];
  return {
    ...wagonPart('lid:' + k, shapes, point(x)),
    anchors: { edge: at(0, 0.98, 0), handle: at(0.42, 0.97, 0.105) },
  };
}
export function hingePose(p: Part, m: BeerMotion) {
  const s = Number(p.id.split(':').at(-1));
  const open = !m.side || s === m.side;
  if (p.id.includes(':cab-door:')) return open ? (s * m.cab * Math.PI) / 2 : 0;
  if (p.id.includes(':door:')) return open ? (-s * m.door * Math.PI) / 2 : 0;
  return p.id.endsWith(':crank') ? m.brake * Math.PI * 2 : 0;
}
function hinged(
  id: string,
  shapes: Part['shapes'],
  pivot: Vec3,
  offset: number,
  handle: Vec3,
) {
  const shift = point(-pivot.x, -pivot.y);
  const move = (v: Vec3) => transform(v, shift, 0);
  const local = shapes.map((shape) => {
    if (shape.kind === 'surface')
      return { ...shape, points: shape.points.map(move) };
    if (shape.kind === 'tube')
      return { ...shape, from: move(shape.from), to: move(shape.to) };
    return { ...shape, from: move(shape.from) };
  });
  return {
    ...wagonPart(id, local, point(pivot.x + offset, pivot.y)),
    anchors: { handle: move(handle), hinge: point(0, 0, pivot.z) },
  };
}
function cabLeaf(s: number, end: number) {
  const shapes = cabSide(s).map((shape) => {
    if (shape.material === 'wagonCabWood')
      return { ...shape, material: 'wagonWhite' as const, color: ivory };
    return shape.color === 0x684330 ? { ...shape, color: 0xa7a699 } : shape;
  });
  return hinged(
    'cab-door:' + s,
    shapes,
    point(3.08, s * 0.71, 2.22),
    end - 4.15,
    point(3.95, s * 0.74, 3.12),
  );
}
function crank(end: number) {
  return {
    ...wagonPart(
      'crank',
      [
        tube(point(0, 0, 2.22), point(0, 0, 3.115), 0.025, iron),
        tube(point(0, 0, 3.115), point(0, 0.13, 3.115), 0.018, iron),
        tube(point(0, 0.13, 3.11), point(0, 0.13, 3.235), 0.022, 0x715036),
      ],
      point(end - 0.19),
    ),
    anchors: { handle: point(0, 0.13, 3.2) },
  };
}
export function beerCabMotion(end: number, m: BeerMotion) {
  return [...sides.map((s) => cabLeaf(s, end)), crank(end)].map((p) => ({
    ...p,
    yaw: hingePose(p, m),
  }));
}
export function beerMovingParts(cab: boolean, m: BeerMotion) {
  const { center, half, end } = beerDimensions(cab);
  const doors = sides.map((s) =>
    hinged(
      'door:' + s,
      door(s, cab),
      point(0.534, s * 1.51, 1.34),
      center,
      point(-0.43, s * 1.54, 2),
    ),
  );
  return [
    ...(cab ? beerCabMotion(end, m) : []),
    ...doors.map((p) => ({
      ...p,
      yaw: hingePose(p, m),
    })),
    ...sides.map((s) => iceLid(s, center + s * (half - 0.95), cab, m.ice)),
  ];
}
