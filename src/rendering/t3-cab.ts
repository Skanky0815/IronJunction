import { panelFrame } from './prussian-panel';
import { t3CoalBox } from './t3-coal-box';
import { t3CabRoof as roof } from './t3-cab-roof';
import { t3CabEnds } from './t3-cab-ends';
import { t3CabArches } from './t3-cab-arches';
import { point } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { T3, T3_CAB as CAB, t3Part } from './t3-spec';
import { fireboxBackhead, paintedInside } from './cab-interior';

export function t3Cab(shadeReach?: number) {
  return [
    ...[-1, 1].map((side) => t3Part(`cab-side:${side}`, cabSide(side))),
    ...t3CabEnds(shadeReach),
    cabInterior(),
    t3Part('cab-roof', roof(CAB.rear - 0.19, -1.61, 1.39, 3.44, 0.26)),
    t3Part(
      'roof-vent-roof',
      roof(CAB.center - 0.274, CAB.center + 0.314, 0.39, 3.83, 0.05),
    ),
    t3Part('roof-vent', [
      box(CAB.center - 0.247, -0.36, 3.64, 0.534, 0.72, 0.18, T3.black),
    ]),
    ...[-1, 1].map((side) => t3Part(`coal-box:${side}`, t3CoalBox(side))),
  ];
}
function cabSide(side: number) {
  const y = side * 1.235;
  return [
    ...paintedInside(sideWallBoxes(y), side > 0 ? 'yMin' : 'yMax'),
    box(CAB.doorRear - 0.05, y - 0.065, 2.23, 0.88, 0.13, 0.055, T3.brass),
    ...panelFrame(
      CAB.doorFront + 0.078,
      CAB.front - 0.08,
      side * 1.273,
      1.465,
      2.21,
    ),
    ...t3CabArches(y),
    ...Array.from({ length: 9 }, (_, i) =>
      tube(
        point(CAB.rear + 0.04, y, 1.51 + i * 0.2),
        point(CAB.rear + 0.04, y + side * 0.025, 1.51 + i * 0.2),
        0.018,
        T3.greenLight,
      ),
    ),
  ];
}

function cabInterior() {
  return t3Part('cab-interior', [
    box(
      CAB.rear + 0.07,
      -1.14,
      CAB.floorZ - 0.07,
      CAB.front - CAB.rear - 0.11,
      2.28,
      0.07,
      0x4c4231,
    ),
    fireboxBackhead({
      x: CAB.front - 0.005,
      half: 0.6,
      bottom: CAB.floorZ,
      shoulder: T3.boilerZ,
      top: T3.boilerZ + 0.5,
    }),
  ]);
}
function sideWallBoxes(y: number) {
  const length = CAB.front - CAB.rear;
  return [
    box(CAB.rear, y - 0.035, 1.38, length, 0.07, 0.9, T3.green),
    ...[
      [CAB.rear, CAB.doorRear - CAB.rear],
      [CAB.doorFront, CAB.front - CAB.doorFront],
    ].map(([x, w]) => box(x, y - 0.035, 2.28, w, 0.07, 1.05, T3.green)),
    box(CAB.rear, y - 0.035, 3.23, length, 0.07, 0.2, T3.green),
  ];
}
