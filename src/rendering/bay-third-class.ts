import { box, tube } from './platform-primitives';
import { point } from './modular/assembly';
import { bayCompartments } from './express-coach-anchors';

const wood = 0x92643d;
const ends = [-1, 1];
function bench(x: number, side: number) {
  const at = (d: number) => x + side * d;
  return [
    ...[0, 0.12, 0.24, 0.36].map((d) =>
      box(at(0.06 + d) - 0.055, -0.57, 1.69, 0.11, 1.94, 0.06, wood),
    ),
    ...[1.77, 1.96, 2.15, 2.34].map((z) =>
      box(at(0.08) - 0.03, -0.57, z, 0.06, 1.94, 0.17, wood),
    ),
    ...[-0.45, 1.19].map((y) =>
      box(at(0.25) - 0.19, y, 1.3, 0.38, 0.07, 0.39, 0x443329),
    ),
  ];
}
function partition(x: number) {
  return [
    box(x, -0.61, 1.3, 0.04, 1.99, 2.13, 0x795b3e),
    tube(point(x, -0.6, 2.96), point(x, 1.33, 2.96), 0.028, 0x463727),
  ];
}
function endDoor(x: number) {
  return [
    box(x, -0.63, 1.3, 1.6, 0.045, 0.84, wood),
    ...[0, 0.38, 1.18, 1.56].map((dx) =>
      box(x + dx, -0.63, 2.14, 0.04, 0.045, 1.29, wood),
    ),
    box(x, -0.63, 3.13, 1.6, 0.045, 0.3, wood),
    box(x + 0.4, -0.645, 1.35, 0.76, 0.02, 0.72, 0x785337),
  ];
}
export function thirdClassInterior() {
  const rooms = bayCompartments('bay11');
  const first = rooms[0].start,
    last = rooms[7].end;
  return [
    ...rooms.flatMap(({ start, end }) => [
      ...partition(start),
      ...bench(start + 0.04, 1),
      ...bench(end, -1),
    ]),
    ...partition(last),
    ...endDoor(first),
    ...endDoor(rooms[7].start),
    box(first - 0.98, -0.6, 1.3, 0.98, 0.05, 2.13, wood),
    box(last, -0.6, 1.3, 1.43, 0.05, 2.13, wood),
    box(last, 0.34, 1.3, 1.43, 0.05, 2.13, wood),
  ];
}
export function thirdClassRoof(xs: number[]) {
  return xs.flatMap((x) => [
    tube(point(x, 0, 3.8), point(x, 0, 3.96), 0.078, 0x303733),
    tube(point(x, 0, 3.96), point(x, 0, 4), 0.117, 0x494941),
    ...ends.map((s) =>
      tube(point(x, s * 0.87, 3.78), point(x, s * 0.87, 3.9), 0.056, 0x555752),
    ),
  ]);
}
