import { t11FrontLampBaseZ, t11FrontLampCenterZ } from './t11-front-apron';
import { point } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { T11, t11Part } from './t11-spec';

export const t141Lamp = { x: 0.215, lift: 1.45 - t11FrontLampBaseZ };
export const t14LampLift = 1.57 - t11FrontLampBaseZ;
export const wannseeDeckZ = 1.4;
export const wannseeLampLift = wannseeDeckZ - t11FrontLampBaseZ;
export const t11LampPosition = (end: number, side: number) =>
  point(
    end > 0 ? T11.frameFront : T11.frameRear - 0.1,
    side * 0.99,
    t11FrontLampCenterZ,
  );
export function t11Lamps() {
  return [-1, 1].flatMap((end) => [-1, 1].map((side) => lamp(end, side)));
}
function lamp(end: number, side: number) {
  const p = t11LampPosition(end, side),
    x = p.x,
    y = p.y,
    z = p.z;
  return t11Part(`lamp:${end}:${side}`, [
    ...mount(end, p),
    ...t11Lantern(x, y, z, end),
  ]);
}
export function t11Lantern(x: number, y: number, z: number, end = 1) {
  return [
    tube(point(x - 0.085, y, z), point(x + 0.085, y, z), 0.145, T11.black),
    tube(
      point(x + end * 0.086, y, z),
      point(x + end * 0.11, y, z),
      0.12,
      0xd7ded3,
    ),
    tube(point(x, y, z + 0.13), point(x, y, z + 0.23), 0.04, T11.black),
    ...carryHandle(x, y, z),
  ];
}
function carryHandle(x: number, y: number, z: number) {
  return [
    tube(
      point(x, y - 0.075, z + 0.2),
      point(x, y - 0.075, z + 0.3),
      0.012,
      T11.black,
    ),
    tube(
      point(x, y - 0.075, z + 0.3),
      point(x, y + 0.075, z + 0.3),
      0.012,
      T11.black,
    ),
    tube(
      point(x, y + 0.075, z + 0.3),
      point(x, y + 0.075, z + 0.2),
      0.012,
      T11.black,
    ),
  ];
}
function mount(end: number, p: ReturnType<typeof point>) {
  return end > 0
    ? [
        box(
          p.x - 0.05,
          p.y - 0.06,
          t11FrontLampBaseZ,
          0.1,
          0.12,
          T11.frontBufferBeamTopZ + 0.055 - t11FrontLampBaseZ,
          T11.black,
        ),
        tube(
          point(p.x, p.y, T11.frontBufferBeamTopZ + 0.055),
          point(p.x, p.y, p.z - 0.13),
          0.035,
          T11.black,
        ),
      ]
    : [
        box(p.x + 0.085, p.y - 0.065, p.z - 0.21, 0.045, 0.13, 0.35, T11.black),
        box(p.x - 0.09, p.y - 0.08, p.z - 0.22, 0.22, 0.16, 0.035, T11.black),
        tube(
          point(p.x + 0.11, p.y, p.z - 0.02),
          point(p.x - 0.055, p.y, p.z - 0.2),
          0.018,
          T11.black,
        ),
      ];
}
