import { benchPart } from './platform-furniture';
import { point } from './modular/assembly';
import type { Part } from './modular/assembly';
import { box } from './platform-primitives';
import { workerFence, workerGate } from './worker-garden-fence';
import { workerVegetableBed } from './worker-garden-plants';
import {
  workerShed,
  workerLaundry,
  workerBarrel,
} from './worker-garden-furnishings';

export function workerGarden(
  id = 'garden',
  x = 0,
  y = 0,
  width = 5.6,
  pathX = 0,
): Part[] {
  return [
    {
      id,
      parent: 'house',
      origin: point(x, y),
      shapes: gardenGround(width, pathX),
      anchors: {
        house: point(),
        gate: point(pathX, 9.9),
        west: point(-width / 2, 5),
        east: point(width / 2, 5),
      },
    },
    ...gardenFence(id, width, pathX),
    ...gardenBeds(id, width),
    ...gardenFurniture(id),
  ];
}
function gardenGround(width: number, pathX: number) {
  return [
    box(-width / 2, 0, -0.035, width, 10, 0.045, 0x8a946b),
    box(pathX - 0.46, 0, 0.012, 0.92, 10, 0.012, 0xb4a581, 'platformGravel'),
    box(
      -width / 2 + 0.1,
      0.08,
      0.013,
      width - 0.2,
      0.75,
      0.015,
      0xb4a581,
      'platformGravel',
    ),
    box(
      pathX + 0.45,
      7.3,
      0.014,
      width / 2 - pathX - 0.52,
      0.75,
      0.015,
      0xb4a581,
      'platformGravel',
    ),
  ].map((shape) => ({ ...shape, underlay: true }));
}
function gardenFence(id: string, width: number, pathX: number) {
  return [
    workerFence(`${id}:fence:west`, id, -width / 2, 0, 10, Math.PI / 2),
    workerFence(`${id}:fence:east`, id, width / 2, 0, 10, Math.PI / 2),
    workerFence(
      `${id}:fence:left`,
      id,
      -width / 2,
      9.95,
      width / 2 + pathX - 0.53,
    ),
    workerFence(
      `${id}:fence:right`,
      id,
      pathX + 0.53,
      9.95,
      width / 2 - pathX - 0.53,
    ),
    { ...workerGate(`${id}:gate`, id), origin: point(pathX - 0.49, 9.95) },
  ];
}
function gardenBeds(id: string, width: number) {
  return [(-width * 2) / 7, (width * 2) / 7].flatMap((x, i) => [
    workerVegetableBed(`${id}:bed:${i}:0`, id, x, 2.4, true),
    workerVegetableBed(`${id}:bed:${i}:1`, id, x, 5.25, false),
  ]);
}
function gardenFurniture(id: string) {
  const shed = workerShed(`${id}:shed`, id);
  shed[0] = { ...shed[0], origin: point(1.55, 8.95), yaw: Math.PI };
  return [
    ...shed,
    {
      ...benchPart(),
      id: `${id}:bench`,
      parent: id,
      origin: point(-1.6, 0.45),
    },
    { ...workerLaundry(`${id}:laundry`, id), origin: point(-0.3, 6.95) },
    { ...workerBarrel(`${id}:barrel`, id), origin: point(2.25, 0.5) },
  ];
}
