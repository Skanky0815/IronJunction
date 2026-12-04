import { t11BunkerRear, t11BunkerShell } from './t11-bunker-profile';
import { point } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { T11, t11Part } from './t11-spec';

const rear = T11.frameRear,
  length = T11.cabRear - rear;
const halfWidth = T11.rearFrameHalfWidth,
  base = T11.cabFloorZ + 0.05;
export function t11CoalBunker() {
  return [
    t11Part('coal-bunker', t11BunkerShell(bunkerBody())),
    t11Part(
      'coal-fill',
      t11BunkerShell([
        box(
          rear + 0.055,
          -halfWidth + 0.055,
          T11.bunkerTopZ - 0.1,
          length - 0.11,
          halfWidth * 2 - 0.11,
          0.035,
          0x30352b,
          'coal',
        ),
      ]),
    ),
    t11Part('bunker-rear-footboard', rearFootboard()),
  ];
}
function bunkerBody() {
  return [
    box(
      rear,
      -halfWidth,
      T11.cabFloorZ,
      length,
      halfWidth * 2,
      0.05,
      T11.green,
    ),
    box(
      rear,
      -halfWidth,
      base,
      0.055,
      halfWidth * 2,
      T11.bunkerTopZ - base,
      T11.green,
    ),
    ...bunkerSides(),
  ];
}
function rearFootboard() {
  const z = T11.bunkerTopZ - 0.24,
    x = t11BunkerRear(z);
  return [
    box(x - 0.2, -0.61, z, 0.2, 1.22, 0.045, T11.black),
    ...[-0.46, 0.46].map((y) =>
      tube(
        point(x + 0.02, y, z - 0.18),
        point(x - 0.15, y, z),
        0.024,
        T11.black,
      ),
    ),
  ];
}

function bunkerSides() {
  return [-1, 1].map((s) =>
    box(
      rear,
      s * (halfWidth - 0.025) - 0.025,
      base,
      length,
      0.05,
      T11.bunkerTopZ - base,
      T11.green,
    ),
  );
}
