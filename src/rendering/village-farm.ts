import { point } from './modular/assembly';
import type { Part } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { houseWalls, houseWindow } from './worker-house-layout';
import { workerHouseShell } from './worker-house-shell';
import { workerHouseRoof } from './worker-house-roof';

function gateLeaf(side: number): Part['shapes'] {
  const wood = 0x745038;
  const shapes: Part['shapes'] = [];
  const x = side < 0 ? -1.6 : 0;
  shapes.push(box(x, 0, 0, 1.59, 0.12, 3, wood, 'platformWeatheredWood'));
  for (const z of [0.24, 2.52]) {
    shapes.push(box(x, 0.12, z, 1.59, 0.08, 0.16, wood, 'hutTimber'));
    const hinge = side > 0 ? 0.92 : -1.6;
    shapes.push(
      box(hinge, 0.2, z + 0.04, 0.68, 0.03, 0.08, 0x353434, 'platformIron'),
    );
  }
  shapes.push(
    tube(
      point(side * 1.53, 0.16, 0.4),
      point(side * 0.08, 0.16, 2.52),
      0.065,
      wood,
      'hutTimber',
    ),
  );
  shapes.push(
    box(side * 1.67 - 0.08, -0.05, 0, 0.16, 0.24, 3.2, wood, 'hutTimber'),
  );
  return shapes;
}

function gate(): Part {
  const wood = 0x745038;
  const shapes: Part['shapes'] = [];
  for (const side of [-1, 1]) shapes.push(...gateLeaf(side));
  shapes.push(box(-1.75, 0, 3, 3.5, 0.2, 0.21, wood, 'hutTimber'));
  return {
    id: 'house:gate',
    parent: 'house:front',
    origin: point(2.85),
    anchors: { threshold: point() },
    shapes,
  };
}

function shutters(x: number): Part['shapes'] {
  return [-1, 1].flatMap((side) => {
    const left = x + side * 0.95 - 0.26;
    return [
      box(left, 0.04, 1.05, 0.52, 0.07, 1.65, 0x486454, 'platformGreenWood'),
      ...[1.23, 2.4].map((z) =>
        box(left, 0.11, z, 0.52, 0.035, 0.09, 0x435147, 'hutTimber'),
      ),
    ];
  });
}

export function ruralHouse(kind: 'farm' | 'croft'): Part[] {
  const farm = kind === 'farm',
    units = farm ? 3 : 2;
  const { door, windows, shell } = facade(farm, units);
  return [
    {
      id: 'house',
      origin: point(),
      anchors: { entrance: point(door, 3.6), ridge: point(0, 0, 6.4) },
      shapes: [],
    },
    ...shell,
    ...workerHouseRoof(units),
    {
      id: 'house:frontage',
      parent: 'house:front',
      origin: point(),
      shapes: [
        box(door - 0.7, 0, 0, 1.4, 0.65, 0.12, 0x918879, 'platformStone'),
        box(door - 0.61, 0, 0.12, 1.22, 0.32, 0.12, 0x918879, 'platformStone'),
        ...windows.flatMap(shutters),
      ],
    },
    ...(farm ? [gate()] : []),
  ];
}

function facade(farm: boolean, units: number) {
  const walls = houseWalls(units);
  const door = farm ? -3.2 : 0;
  const windows = farm ? [-6.3, -0.5, 6.35] : [-3.1, 3.1];
  walls[0].openings = [
    ...windows.map((x) => houseWindow(x)),
    { x: door, z: 0.24, width: 1.04, height: 2.35, door: true },
  ].sort((a, b) => a.x - b.x);
  const shell = workerHouseShell(units, walls);
  for (const part of shell.filter(
    (p) => p.parent === 'house' && !p.id.includes('foundation'),
  )) {
    for (const shape of part.shapes)
      if (shape.material === 'hutBrick' && !farm) shape.material = 'hutPlaster';
  }
  return { door, windows, shell };
}
