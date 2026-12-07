import { flowerBoxShapes } from './flower-box-model';
import { point } from './modular/assembly';
import type { Part } from './modular/assembly';
import { box, surface } from './platform-primitives';
const WOOD = 0x36554a;
const GLASS = 0x899c91;
function windowShapes() {
  return [
    box(-0.49, 0, 1.06, 0.98, 0.025, 1.08, 0x3e4038),
    box(-0.4, 0.028, 1.15, 0.8, 0.015, 0.88, GLASS, 'litGlass'),
    ...curtainShapes(),
    ...[-0.48, 0.4].map((x) =>
      box(x, 0.025, 1.07, 0.08, 0.11, 1.06, WOOD, 'platformGreenWood'),
    ),
    ...[1.07, 2.05].map((z) =>
      box(-0.48, 0.025, z, 0.96, 0.11, 0.08, WOOD, 'platformGreenWood'),
    ),
    box(-0.025, 0.06, 1.15, 0.05, 0.05, 0.9, WOOD, 'platformGreenWood'),
    box(-0.4, 0.06, 1.74, 0.8, 0.05, 0.045, WOOD, 'platformGreenWood'),
    box(-0.55, -0.005, 1.0, 1.1, 0.22, 0.07, 0xb9ae95, 'platformStone'),
    box(-0.4, 0.045, 1.16, 0.36, 0.006, 0.2, 0x748b83),
    ...flowerBoxShapes(1.02, point(0, 0.16, 1.07)),
  ];
}
export function hutOpenings(): Part[] {
  const positions = [
    { id: 'front', x: -0.85, y: 1.21, yaw: 0 },
    { id: 'side', x: 1.71, y: 0, yaw: -Math.PI / 2 },
    { id: 'west', x: -1.71, y: 0, yaw: Math.PI / 2 },
  ];
  return [
    ...positions.map((p) => ({
      id: `hut-window-${p.id}`,
      parent: 'hut',
      origin: point(p.x, p.y),
      yaw: p.yaw,
      shapes: windowShapes(),
    })),
    {
      id: 'hut-door',
      parent: 'hut',
      origin: point(0.9, 1.21),
      shapes: doorShapes(),
    },
  ];
}
function doorShapes() {
  return [
    { ...box(-0.47, 0, 0.18, 0.94, 0.025, 1.95, 0x25372f), underlay: true },
    {
      ...box(-0.39, 0.03, 0.18, 0.78, 0.045, 1.87, WOOD, 'platformGreenWood'),
      underlay: true,
    },
    ...[-0.47, 0.39].map((x) =>
      box(x, 0.02, 0.18, 0.08, 0.12, 1.95, WOOD, 'platformGreenWood'),
    ),
    ...doorPanel(0.48, 0.56),
    ...doorPanel(1.25, 0.63),
    ...[0.3, 1.09, 1.95].map((z) =>
      box(-0.36, 0.078, z, 0.72, 0.035, 0.055, WOOD, 'platformGreenWood'),
    ),
    box(-0.47, 0.02, 2.05, 0.94, 0.12, 0.08, WOOD, 'platformGreenWood'),
    box(0.25, 0.115, 1.0, 0.035, 0.018, 0.15, 0x665c39),
    box(0.22, 0.14, 1.08, 0.12, 0.035, 0.025, 0xc3b38b),
  ];
}
function doorPanel(z: number, height: number) {
  return [
    box(-0.3, 0.08, z, 0.6, 0.018, height, 0x233d30),
    ...Array.from({ length: 3 }, (_, i) =>
      box(
        -0.267 + i * 0.18,
        0.1,
        z + 0.035,
        0.174,
        0.008,
        height - 0.07,
        WOOD,
        'platformGreenWood',
      ),
    ),
    ...[-0.3, 0.274].map((x) =>
      box(x, 0.098, z, 0.026, 0.025, height, 0x466653),
    ),
    box(-0.3, 0.098, z, 0.6, 0.025, 0.026, 0x294636),
    box(-0.3, 0.098, z + height - 0.026, 0.6, 0.025, 0.026, 0x4a6957),
  ];
}

function curtainShapes() {
  return [-1, 1].flatMap((side) => {
    const p = (x: number, z: number) => point(x * side, 0.049, z);
    return [
      surface(
        [p(0.39, 2.02), p(0.12, 2.02), p(0.24, 1.17), p(0.39, 1.17)],
        0xf6f4eb,
      ),
      ...[0.29, 0.34].map((x) =>
        box(x * side - 0.009, 0.05, 1.19, 0.018, 0.003, 0.81, 0xd9d8d0),
      ),
    ];
  });
}
