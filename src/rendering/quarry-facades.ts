import { point } from './modular/assembly';
import type { Part } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
import { buildingWindow, buildingDoor } from './building-openings';
const part = (
  id: string,
  shapes: Part['shapes'],
  origin: Part['origin'],
  yaw = 0,
): Part => ({
  id: `quarry:opening:${id}`,
  parent: 'quarry',
  origin,
  yaw,
  shapes,
});
export function quarryFacades(kind: 'crusher' | 'workshop'): Part[] {
  const tower = kind === 'crusher',
    center = tower ? -12 : -2,
    y = tower ? 3.54 : 3.04;
  return [-1, 1].flatMap((side) => [
    ...[-2, 2].map((x, i) =>
      part(
        `${kind}:window:${side}:${i}`,
        buildingWindow(1.5, 1.4, tower ? 5 : 1.55),
        point(center + side * x, side * y + (tower ? -1 : 0)),
        side < 0 ? Math.PI : 0,
      ),
    ),
    part(
      `${kind}:frame:${side}`,
      tower ? upperFrame() : workshopFrame(),
      point(center, side * y + (tower ? -1 : 0)),
      side < 0 ? Math.PI : 0,
    ),
    ...(tower ? [] : workshopDoor(center, y, side)),
    ...gableEnds(kind, side),
  ]);
}
function upperFrame() {
  return [
    ...[-3.9, 0, 3.9].map((x) =>
      box(x - 0.09, 0, 3.4, 0.18, 0.16, 4.6, 0x4b3b28, 'sawmillBeam'),
    ),
    ...[3.4, 7.8].map((z) =>
      box(-4, 0, z, 8, 0.16, 0.14, 0x4b3b28, 'sawmillBeam'),
    ),
  ];
}
function workshopFrame() {
  return [-5.85, -3.8, 3.8, 5.85].map((x) =>
    box(x - 0.1, 0, 0, 0.2, 0.15, 4.2, 0x4b3b28, 'sawmillBeam'),
  );
}
function gableEnds(kind: 'crusher' | 'workshop', side: number): Part[] {
  const tower = kind === 'crusher',
    d = tower ? 3.5 : 3,
    z = tower ? 8 : 4.2,
    h = tower ? 1.8 : 1.5;
  const origin = point(
      (tower ? -12 : -2) + side * (tower ? 4.01 : 6.01),
      tower ? -1 : 0,
    ),
    yaw = (-side * Math.PI) / 2;
  return [
    part(`${kind}:gable:${side}`, gablePanel(d, z, h), origin, yaw),
    part(
      `${kind}:end-frame:${side}`,
      endFrame(d, z, h, tower ? 3.4 : 0),
      origin,
      yaw,
    ),
  ];
}
function gablePanel(d: number, z: number, h: number) {
  return [
    surface(
      [point(-d, 0, z), point(d, 0, z), point(0, 0, z + h)],
      0xf3f0e7,
      'hutPlaster',
    ),
  ];
}
function endFrame(d: number, z: number, h: number, base: number) {
  return [
    ...endPosts(d, z, h, base),
    ...[base, z - 0.12].map((height) =>
      box(-d, 0.06, height, d * 2, 0.16, 0.12, 0x4b3b28, 'sawmillBeam'),
    ),
    ...endBraces(d, z, h, base),
  ];
}
function endPosts(d: number, z: number, h: number, base: number) {
  return [
    box(
      -0.09,
      0.06,
      base,
      0.18,
      0.16,
      z + h - base - 0.1,
      0x4b3b28,
      'sawmillBeam',
    ),
    ...[-1, 1].map((side) =>
      box(
        side * (d - 0.1) - 0.08,
        0.06,
        base,
        0.16,
        0.16,
        z - base,
        0x4b3b28,
        'sawmillBeam',
      ),
    ),
  ];
}
function endBraces(d: number, z: number, h: number, base: number) {
  return [-1, 1].flatMap((side) => [
    tube(
      point(side * (d - 0.18), 0.16, base + 0.22),
      point(side * 0.12, 0.16, z - 0.2),
      0.075,
      0x4b3b28,
      'sawmillBeam',
    ),
    tube(
      point(side * (d - 0.22), 0.16, z + 0.08),
      point(side * 0.1, 0.16, z + h - 0.18),
      0.06,
      0x4b3b28,
      'sawmillBeam',
    ),
  ]);
}

function workshopDoor(center: number, y: number, side: number) {
  return [
    part(
      `workshop:door:${side}`,
      buildingDoor(),
      point(center, side * y),
      side < 0 ? Math.PI : 0,
    ),
  ];
}
