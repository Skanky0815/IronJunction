import { ssmlBogieFrame } from './ssml-bogie-frame';
import { point, type Part } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { wheelRing } from './goods-wagon-primitives';
import { SSML as S } from './ssml-spec';
const BLACK = 0x343b33;
export function ssmlBogies(phase: number): Part[] {
  return [-1, 1].flatMap((end) => {
    const root = 'ssml:bogie:' + end;
    return [
      {
        id: root,
        parent: 'flat',
        origin: point(end * S.pivot),
        drive: 'bogie:' + end,
        shapes: ssmlBogieFrame(),
        anchors: { pivot: point(0, 0, 1.15) },
      },
      ...[-1, 1].flatMap((axle) => axleParts(root, axle, phase, end > 0)),
    ];
  });
}
function axleParts(
  root: string,
  axle: number,
  phase: number,
  braked: boolean,
): Part[] {
  return [
    {
      id: root + ':axle:' + axle,
      parent: root,
      origin: point(axle),
      shapes: wheels(braked),
      anchors: {
        center: point(0, 0, S.wheelRadius),
        'rail:-1': point(0, -0.75),
        'rail:1': point(0, 0.75),
      },
    },
    {
      id: root + ':wheel-spokes:' + axle,
      parent: root,
      origin: point(axle),
      shapes: [-1, 1].flatMap((side) => spokes(side, phase)),
    },
  ];
}
function wheels(braked: boolean) {
  return [
    tube(point(0, -1.02, 0.47), point(0, 1.02, 0.47), 0.065, BLACK),
    ...[-1, 1].flatMap((side) => [
      ...wheelRing(0, side * 0.75, 0.47, 0.47, 0.385, 0.14, 0x62685d),
      ...wheelRing(0, side * 0.685, 0.47, 0.495, 0.44, 0.024, BLACK),
      tube(
        point(0, side * 0.75 - 0.08, 0.47),
        point(0, side * 0.75 + 0.08, 0.47),
        0.1,
        BLACK,
      ),
      ...(braked ? brakeShoes(side) : []),
    ]),
  ];
}
function spokes(side: number, phase: number) {
  return Array.from({ length: 8 }, (_, i) => {
    const angle = phase + (i * Math.PI) / 4;
    const at = (r: number) =>
      point(r * Math.cos(angle), side * 0.75, 0.47 + r * Math.sin(angle));
    return tube(at(0.09), at(0.39), 0.03, BLACK);
  });
}
function brakeShoes(side: number) {
  return [-1, 1].flatMap((end) => [
    box(end * 0.48 - 0.045, side * 0.75 - 0.07, 0.25, 0.09, 0.14, 0.32, BLACK),
    tube(
      point(end * 0.48, side * 0.84, 0.55),
      point(end * 0.62, side * 0.84, 0.9),
      0.021,
      BLACK,
    ),
  ]);
}
