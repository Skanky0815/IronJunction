import { point } from './modular/assembly';
import type { Part } from './modular/assembly';
import { box } from './platform-primitives';
import {
  townWidth,
  TOWN_GROUND_HEIGHT,
  type TownOptions,
} from './town-house-layout';
import type { TownOpening } from './town-house-windows';
export function townShopOpenings(
  width: number,
  entrance = true,
  doubleDoor = false,
): TownOpening[] {
  return entrance
    ? [
        { x: -width * 0.3, z: 0.55, width: width * 0.3, height: 2.95 },
        {
          x: 0,
          z: 0.4,
          width: doubleDoor ? 1.7 : 1.25,
          height: 3.25,
          door: true,
          doubleDoor,
        },
        { x: width * 0.3, z: 0.55, width: width * 0.3, height: 2.95 },
      ]
    : [-1, 1].map((s) => ({
        x: s * width * 0.25,
        z: 0.55,
        width: width * 0.36,
        height: 2.95,
      }));
}
export function townShopSigns(o: TownOptions): Part[] {
  if (o.use !== 'shop') return [];
  const corner = o.form === 'corner',
    width = townWidth(o);
  return [
    signPart(
      'front',
      corner ? width - 2.3 : width - 0.5,
      point(corner ? -0.9 : 0, 4.2, TOWN_GROUND_HEIGHT - 0.11),
      0,
    ),
    ...(corner ? cornerSigns(width) : []),
  ];
}
function signPart(
  id: string,
  w: number,
  origin: ReturnType<typeof point>,
  yaw: number,
): Part {
  return {
    id: 'town:shop-sign:' + id,
    parent: 'town',
    origin,
    yaw,
    anchors: { lettering: point(0, 0.14, 0.19) },
    shapes: signShapes(w),
  };
}

function signShapes(w: number): Part['shapes'] {
  return [
    box(-w / 2, 0, -0.04, w, 0.12, 0.46, 0x53624f, 'townDoor'),
    box(
      -w / 2 - 0.04,
      0,
      -0.08,
      w + 0.08,
      0.17,
      0.05,
      0xd7c9a8,
      'platformStone',
    ),
    box(
      -w / 2 - 0.04,
      0,
      0.42,
      w + 0.08,
      0.17,
      0.05,
      0xd7c9a8,
      'platformStone',
    ),
  ];
}

function cornerSigns(width: number): Part[] {
  const z = TOWN_GROUND_HEIGHT - 0.11;
  return [
    signPart('east', 5.9, point(width / 2, -0.9, z), -Math.PI / 2),
    signPart('entrance', 2.3, point(width / 2 - 0.9, 3.3, z), -Math.PI / 4),
  ];
}
