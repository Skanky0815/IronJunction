import { box, tube } from './platform-primitives';
import { point } from './modular/assembly';
import { coachPart } from './compartment-coach-spec';

export function coachGasTanks() {
  return [-1, 1].map((end) =>
    coachPart(`gas-tank:${end}`, coachGasTankShapes(), point(end * 1.75)),
  );
}
export function coachGasTankShapes() {
  return [
    tube(point(-0.95, 0, 0.65), point(0.95, 0, 0.65), 0.23, 0x41483e),
    ...tankCaps(),
    ...[-0.68, 0.68].flatMap((x) => [
      tube(
        point(x - 0.025, 0, 0.65),
        point(x + 0.025, 0, 0.65),
        0.24,
        0x68705f,
      ),
      ...[-0.21, 0.21].map((y) =>
        box(x - 0.025, y - 0.025, 0.75, 0.05, 0.05, 0.29, 0x333d31),
      ),
    ]),
    tube(point(-1.07, 0, 0.65), point(-1.16, 0, 0.65), 0.035, 0x82744d),
  ];
}

function tankCaps() {
  return [-1, 1].flatMap((end) => [
    tube(
      point(end * 0.95, 0, 0.65),
      point(end * 1.01, 0, 0.65),
      0.19,
      0x3c4439,
    ),
    tube(
      point(end * 1.01, 0, 0.65),
      point(end * 1.04, 0, 0.65),
      0.11,
      0x41483e,
    ),
  ]);
}
