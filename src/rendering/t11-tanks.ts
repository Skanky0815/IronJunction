import { t11WaterNeck } from './t11-water-lid';
import { t11CoalBunker } from './t11-coal-bunker';
import { t11TankBody, t11TankTop } from './t11-tank-body';
import { point } from './modular/assembly';
import { tube } from './platform-primitives';
import { T11, t11Part } from './t11-spec';

export function t11Tanks() {
  return [
    ...[-1, 1].map((s) => t11Part(`water-tank:${s}`, tank(s))),
    ...t11CoalBunker(),
    ...[-1, 1].map(t11WaterNeck),
  ];
}
function tank(side: number) {
  return [
    ...t11TankBody(side),
    ...verticalRivets(side),
    ...horizontalRivets(side),
  ];
}
function verticalRivets(side: number) {
  return [T11.cabFront + 0.05, -1.05, 0.1, 1.43, T11.tankFront - 0.08].flatMap(
    (x) =>
      Array.from({ length: 8 }, (_, i) => T11.tankBottomZ + 0.08 + i * 0.14)
        .filter(
          (z) =>
            z < t11TankTop(x) - 0.06 &&
            (x <= T11.tankLowerStepX || z > T11.cylinderDeckZ + 0.085),
        )
        .map((z) =>
          tube(
            point(x, side * 1.24, z),
            point(x, side * 1.263, z),
            0.013,
            T11.greenLight,
          ),
        ),
  );
}
function horizontalRivets(side: number) {
  return Array.from(
    { length: Math.floor((T11.tankFront - T11.cabFront - 0.1) / 0.18) + 1 },
    (_, i) => {
      const x = T11.cabFront + 0.1 + i * 0.18;
      return [
        x > T11.tankLowerStepX
          ? T11.cylinderDeckZ + 0.14
          : T11.tankBottomZ + 0.09,
        t11TankTop(x) - 0.1,
      ].map((z) =>
        tube(
          point(x, side * 1.24, z),
          point(x, side * 1.26, z),
          0.011,
          T11.greenLight,
        ),
      );
    },
  ).flat();
}
