import { panelFrame } from './prussian-panel';
import { T3_COAL_INLET } from '../shared/t3-geometry';
import { point } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { T3 } from './t3-spec';

export function t3CoalBox(side: number) {
  const y = side * 0.92;
  return [
    box(-1.81, y - 0.29, 1.39, 1.94, 0.58, 0.88, T3.green),
    ...panelFrame(-1.68, 0, side * 1.215, 1.51, 2.15),
    ...rim(y),
    ...rivets(y, side),
  ];
}

function rivets(y: number, side: number) {
  return [
    ...[-1.73, 0.04].flatMap((x) =>
      [1.47, 2.15].map((z) =>
        tube(
          point(x, y + side * 0.296, z),
          point(x, y + side * 0.312, z),
          0.014,
          T3.greenLight,
        ),
      ),
    ),
  ];
}

function rim(y: number) {
  return [box(-1.8, y - 0.31, 2.27, 1.95, 0.62, 0.035, T3.green)];
}

export function t3CoalPosition(side: number) {
  return point(T3_COAL_INLET.x, side * T3_COAL_INLET.y, T3_COAL_INLET.z);
}
