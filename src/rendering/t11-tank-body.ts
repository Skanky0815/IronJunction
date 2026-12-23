import { point } from './modular/assembly';
import { box, surface } from './platform-primitives';
import { T11 } from './t11-spec';

export const t11TankTop = (x: number) =>
  T11.tankTopZ -
  Math.max(
    0,
    Math.min(1, (x - T11.axles[2]) / (T11.tankFront - T11.axles[2])),
  ) *
    0.2;
export function t11TankBody(side: number) {
  const y = side > 0 ? 0.57 : -1.24;
  const front = T11.tankFront;
  return [
    ...extrude(tankProfile(), y, 0.67, T11.green),
    box(
      T11.cabFront - 0.05,
      y - 0.015,
      T11.tankTopZ,
      T11.axles[2] - T11.cabFront + 0.05,
      0.7,
      0.045,
      T11.green,
    ),
    ...extrude(
      [
        [T11.axles[2], T11.tankTopZ],
        [front + 0.02, t11TankTop(front)],
        [front + 0.02, t11TankTop(front) + 0.045],
        [T11.axles[2], T11.tankTopZ + 0.045],
      ],
      y - 0.015,
      0.7,
      T11.green,
    ),
  ];
}
export function extrude(
  profile: [number, number][],
  y: number,
  width: number,
  color: number,
) {
  const back = profile.map(([x, z]) => point(x, y, z));
  const front = profile.map(([x, z]) => point(x, y + width, z));
  return [
    surface(back, color),
    surface([...front].reverse(), color),
    ...back.map((p, i) => {
      const next = (i + 1) % back.length;
      return surface([p, front[i], front[next], back[next]], color);
    }),
  ];
}

function tankProfile() {
  const front = T11.tankFront,
    highFloor = T11.cylinderDeckZ + 0.065;
  return [
    [T11.cabFront - 0.03, T11.tankFloorZ],
    [T11.tankLowerStepX, T11.tankFloorZ],
    [T11.tankLowerStepX, highFloor],
    [front, highFloor],
    [front, t11TankTop(front)],
    [T11.axles[2], T11.tankTopZ],
    [T11.cabFront - 0.03, T11.tankTopZ],
  ] as [number, number][];
}
