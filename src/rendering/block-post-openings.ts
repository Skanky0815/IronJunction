import { point } from './modular/assembly';
import type { Part, Vec3 } from './modular/assembly';
import {
  buildingWindow,
  buildingDoor,
  buildingNameBoard,
} from './building-openings';
import { box, surface } from './platform-primitives';
import { buildingStoneSteps } from './building-masonry';

export function blockPostOpenings(steep: boolean): Part[] {
  return [
    ...[0, Math.PI].flatMap((yaw, side) => facade(yaw, side)),
    ...[-1, 1].flatMap((side) => endFacade(side, steep)),
  ];
}

function facade(yaw: number, side: number): Part[] {
  const y = side ? -1.81 : 1.81;
  return [
    opening(`upper-${side}`, point(0, y), yaw, windowShapes(1.05, 1.4, 3.55)),
    ...lowerOpenings(yaw, side, y),
    opening(
      `name-${side}`,
      point(0, side ? -1.99 : 1.99),
      yaw,
      buildingNameBoard(1.55, 5.28, 0.65),
    ),
  ];
}

function lowerOpenings(yaw: number, side: number, y: number): Part[] {
  if (side)
    return [
      opening('back-lower', point(0, y), yaw, windowShapes(0.8, 1.3, 0.65)),
    ];
  const door = opening('entrance', point(-0.82, y), yaw, serviceDoor());
  door.anchors = { threshold: point(0, 0.22, 0.3), stairFoot: point(0, 0.65) };
  return [
    door,
    {
      id: 'block-post:step',
      parent: door.id,
      origin: point(),
      shapes: buildingStoneSteps(),
    },
    opening(
      'front-lower-window',
      point(0.82, y),
      yaw,
      windowShapes(0.65, 1.3, 0.65),
    ),
  ];
}

function endFacade(side: number, steep: boolean): Part[] {
  const x = side * 1.91,
    yaw = (-side * Math.PI) / 2;
  const upper =
    steep && side < 0
      ? buildingDoor().map((shape) => ({
          ...shape,
          from: point(shape.from.x, shape.from.y, shape.from.z + 2.7),
        }))
      : windowShapes(1.05, 1.4, 3.55);
  return [
    opening(`end-upper-${side}`, point(x, 0), yaw, upper),
    opening(
      `end-lower-${side}`,
      point(x, 0),
      yaw,
      windowShapes(0.65, 1.3, 0.65),
    ),
  ];
}

function windowShapes(width: number, height: number, sill: number) {
  return [
    ...buildingWindow(width, height, sill, 'litGlass'),
    ...segmentArch(width, sill + height + 0.04),
  ];
}

function serviceDoor() {
  return [
    box(-0.4, 0, 0.29, 0.8, 0.03, 1.82, 0x4a4438),
    ...Array.from({ length: 5 }, (_, i) =>
      box(
        -0.35 + i * 0.14,
        0.04,
        0.3,
        0.134,
        0.04,
        1.72,
        0x657063,
        'platformWeatheredWood',
      ),
    ),
    ...[0.65, 1.6].map((z) =>
      box(-0.34, 0.09, z, 0.2, 0.035, 0.045, 0x464d42, 'platformIron'),
    ),
    box(0.22, 0.1, 1.15, 0.065, 0.025, 0.025, 0xb3aa84),
    ...segmentArch(0.74, 2.05),
  ];
}

function segmentArch(width: number, z: number) {
  return Array.from({ length: 9 }, (_, i) => {
    const p = (t: number, outer: boolean) =>
      point(
        (t - 0.5) * (width + (outer ? 0.3 : 0.04)),
        0.13,
        z + Math.sin(t * Math.PI) * (outer ? 0.26 : 0.13),
      );
    const a = i / 9 + 0.005,
      b = (i + 1) / 9 - 0.005;
    return surface(
      [p(a, false), p(a, true), p(b, true), p(b, false)],
      0xa87958,
      'hutBrick',
    );
  });
}

function opening(
  id: string,
  origin: Vec3,
  yaw: number,
  shapes: Part['shapes'],
): Part {
  return {
    id: `block-post:opening:${id}`,
    parent: 'block-post',
    origin,
    yaw,
    shapes,
  };
}
