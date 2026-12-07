import { point } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { brakeCabGlass } from './brake-cab-interior';
import {
  flatWagonPart as part,
  FLAT_RED as red,
  FLAT_BLACK as black,
} from './flat-wagon-spec';
export function flatWagonCabDoors(x: number) {
  return [-1, 1].map((side) => ({
    ...part('cab-door:' + side, door(side), point(x + 0.14, side * 0.6, 1.305)),
    drive: 'cabDoor:' + side,
    anchors: { hinge: point(), handle: point(0.39, side * 0.055, 0.85) },
  }));
}
function door(side: number) {
  return [
    box(0.005, -0.035, 0.015, 0.45, 0.07, 1.035, red, 'coachPaint'),
    ...[0.005, 0.385].map((x) => box(x, -0.035, 1.05, 0.07, 0.07, 0.53, red)),
    box(0.005, -0.035, 1.51, 0.45, 0.07, 0.07, red),
    ...brakeCabGlass(point(0.075, 0, 1.05), 0.31, 0.46, 'y'),
    ...fittings(side),
  ];
}
function fittings(side: number) {
  const y = side * 0.043;
  return [
    ...[0.01, 0.435].map((x) =>
      box(x, y - 0.006, 0.025, 0.015, 0.012, 1.54, 0x613b30),
    ),
    ...[0.025, 1.025, 1.55].map((z) =>
      box(0.01, y - 0.006, z, 0.44, 0.012, 0.018, 0x613b30),
    ),
    ...[0.28, 1.37].map((z) =>
      box(0.015, y - 0.008, z, 0.1, 0.016, 0.025, black),
    ),
    tube(
      point(0.39, side * 0.055, 0.78),
      point(0.39, side * 0.055, 0.91),
      0.016,
      black,
    ),
  ];
}
