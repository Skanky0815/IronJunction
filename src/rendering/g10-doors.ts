import { wagonDoorStep } from './goods-wagon-steps';
import { point } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { wagonPart } from './goods-wagon-primitives';

export function g10Doors(open: boolean) {
  return [-1, 1].flatMap((side) => [
    wagonPart(`door:${side}`, panel(side), point(open ? 1.87 : 0)),
    wagonPart(`door-rail:${side}`, [
      box(-1.03, side * 1.48 - 0.025, 3.19, 3.93, 0.05, 0.06, 0x464a3b),
      box(-1.03, side * 1.46 - 0.035, 1.2, 3.93, 0.07, 0.055, 0x4b503d),
    ]),
    wagonPart(`door-step:${side}`, wagonDoorStep(1.48, side, 1.82)),
  ]);
}
function panel(side: number) {
  const y = side * 1.48;
  return [
    box(-0.91, y - 0.025, 1.3, 1.82, 0.05, 1.88, 0x694331, 'wagonWood'),
    ...doorBoards(y),
    ...[-0.88, 0.88].map((x) =>
      box(
        x - 0.026,
        y + side * 0.055 - 0.018,
        1.27,
        0.052,
        0.036,
        1.94,
        0x4a4b3b,
      ),
    ),
    ...[1.3, 2.95].map((z) =>
      box(-0.91, y + side * 0.055 - 0.018, z, 1.82, 0.036, 0.055, 0x464a38),
    ),
    ...[-0.75, 0.75].map((x) =>
      box(x - 0.05, y - 0.025, 3.12, 0.1, 0.05, 0.13, 0x3f4838),
    ),
    ...doorHandles(y, side),
  ];
}
function doorHandles(y: number, side: number) {
  return [
    tube(
      point(-0.46, y + side * 0.085, 1.95),
      point(-0.18, y + side * 0.085, 1.95),
      0.018,
      0x4b523f,
    ),
    tube(
      point(0.04, y + side * 0.09, 1.45),
      point(0.04, y + side * 0.09, 2.05),
      0.018,
      0x51583f,
    ),
  ];
}
export { g10Crates } from './covered-cargo';
function doorBoards(y: number) {
  return Array.from({ length: 11 }, (_, i) =>
    box(
      -0.91,
      y - 0.04,
      1.33 + i * 0.164,
      1.82,
      0.08,
      0.153,
      0x925745,
      'wagonWood',
    ),
  );
}
