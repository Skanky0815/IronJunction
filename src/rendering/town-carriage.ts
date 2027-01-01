import { circularArc, composite, line, sample } from '../simulation/geometry';
import { point, type PlacedPart, type Vec3 } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { placedPersonnel } from './personnel-model';
import { personnelPose } from './personnel-poses';
import { animal } from './village-livestock';

const q = Math.PI / 2;
const lane = composite([
  line(point(496, 103.2), point(641, 103.2)),
  ...circularArc(point(641, 109.6), 6.4, -q, q),
  line(point(647.4, 109.6), point(647.4, 163.6)),
  ...circularArc(point(641, 163.6), 6.4, 0, q),
  line(point(641, 170), point(496, 170)),
  ...circularArc(point(496, 163.6), 6.4, q, q),
  line(point(489.6, 163.6), point(489.6, 109.6)),
  ...circularArc(point(496, 109.6), 6.4, Math.PI, q),
]);
const wood = 0x875736,
  iron = 0x35312e;
const sides = [-1, 1];
const cart = [
  tube(point(-0.9, -0.85, 0.46), point(-0.9, 0.85, 0.46), 0.08, iron),
  box(-2.05, -0.69, 0.99, 2.38, 1.38, 0.13, wood, 'timber'),
  box(-2.05, -0.69, 1.12, 0.08, 1.38, 0.45, wood, 'timber'),
  box(-0.43, -0.68, 1.12, 0.47, 1.36, 0.32, 0x563925, 'timber'),
  ...[-1.85, -1.16].map((x) =>
    box(x, -0.55, 1.12, 0.63, 1.1, 0.64, 0xad8150, 'cargoWood'),
  ),
  ...sides.flatMap((s) => [
    box(-2.05, s * 0.65 - 0.04, 1.12, 2.38, 0.08, 0.42, wood, 'timber'),
    tube(
      point(0.05, 0.57 * s, 1.04),
      point(2.42, 0.43 * s, 1.06),
      0.04,
      wood,
      'timber',
    ),
    tube(point(0.31, s * 0.16, 1.66), point(2.95, s * 0.14, 1.42), 0.012, iron),

    tube(point(-0.9, 0.47 * s, 0.46), point(-0.9, 0.47 * s, 1.03), 0.095, iron),
  ]),
];
function rim(a: number, y: number) {
  const hub = point(-0.9, y, 0.46);
  const edge = (u: number) =>
    point(-0.9 + 0.43 * Math.cos(u), y, 0.46 + 0.43 * Math.sin(u));
  return Array.from({ length: 16 }, (_, i) => {
    const t = a + (i * Math.PI) / 8;
    return [
      tube(edge(t), edge(t + Math.PI / 8), 0.032, iron),
      ...(i % 2 ? [] : [tube(hub, edge(t), 0.027, wood, 'timber')]),
    ];
  }).flat();
}
function coachman() {
  const p = personnelPose('driver');
  for (const i of [0, 1]) {
    const s = i * 2 - 1;
    p.knees[i] = point(0.43, 0.13 * s, 0.83);
    p.feet[i] = point(0.51, 0.13 * s, 0.43);
    p.hands[i] = point(0.51, 0.16 * s, 1.12);
  }
  return placedPersonnel('driver', point(-0.2, 0, 0.57), 0, p);
}
const driver = coachman();
const stride = new Map<number, PlacedPart['shapes']>();
function horse(step: number) {
  let shapes = stride.get(step);
  if (!shapes) {
    shapes = animal(
      true,
      1,
      0,
      0,
      0.4 * Math.sin((step * Math.PI) / 8),
      step / 16,
    );
    shapes.push(
      ...sides.map((s) =>
        tube(point(0.36, s * 0.43, 1.06), point(0.5, 0, 1.58), 0.04, iron),
      ),
    );
    stride.set(step, shapes);
  }
  return shapes;
}
export function cartLocation(time: number) {
  return sample(lane, ((time % 300) * lane.length) / 300);
}
export function cartParts(t: number): PlacedPart[] {
  const distance = (t * lane.length) / 300;
  const wheel = -distance / 0.46;
  const item = (id: string, position: Vec3, shapes: PlacedPart['shapes']) => ({
    id,
    position,
    origin: point(),
    angle: 0,
    shapes,
  });
  return [
    item('cart', point(), cart),
    item(
      'wheels',
      point(),
      sides.flatMap((s) => rim(wheel, s * 0.84)),
    ),
    item(
      'horse',
      point(1.94, 0),
      horse(Math.floor((distance * 16) / 1.35) % 16),
    ),
    ...driver,
  ];
}
export const carriage = {
  key: 'fuhrwerk',
  radius: 4,
  center: point(),
  period: 300,
  idle: () => cartParts(0),
  moving: cartParts,
};
