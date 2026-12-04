import { point } from './modular/assembly';
import type { Part } from './modular/assembly';
import { box, tube, surface } from './platform-primitives';
import { buildingWindow } from './building-openings';

const part = (
  id: string,
  shapes: Part['shapes'],
  origin = point(),
  yaw = 0,
): Part => ({
  id: `sawmill:${id}`,
  parent: 'sawmill',
  origin,
  yaw,
  shapes,
});
export function sawmillFacades(): Part[] {
  return [-1, 1].flatMap((side) => [
    part(
      `hall:frame:${side}`,
      longFrame(),
      point(-6, side * 3.53),
      side < 0 ? Math.PI : 0,
    ),
    ...[-10, -6, -2, 2, 6].map((x, i) =>
      part(
        `opening:window:${side}:${i}`,
        buildingWindow(1.7, 1.15, 1.65),
        point(-6 + side * x, side * 3.56),
        side < 0 ? Math.PI : 0,
      ),
    ),
    part(
      `opening:gate:${side}`,
      slidingGate(),
      point(-6 + side * 10, side * 3.58),
      side < 0 ? Math.PI : 0,
    ),
    ...endFacades(side),
  ]);
}
function longFrame() {
  return [
    ...Array.from({ length: 7 }, (_, i) =>
      box(-12 + i * 4 - 0.11, 0, 0.3, 0.22, 0.2, 3.8, 0x443626, 'sawmillBeam'),
    ),
    ...Array.from({ length: 96 }, (_, i) => boardJoints(-12 + i * 0.25)).flat(),
  ];
}
function boardJoints(x: number) {
  if (x > 8.2 && x < 11.8) return [];
  const window = [-10, -6, -2, 2, 6].some(
    (center) => Math.abs(center - x) < 1.02,
  );
  return (
    window
      ? [
          [0.4, 1.42],
          [3.04, 3.48],
        ]
      : [[0.4, 3.48]]
  ).map(([z, top]) => box(x, 0.015, z, 0.014, 0.03, top - z, 0x72634d));
}
function slidingGate() {
  return [
    box(-1.65, 0, 0.32, 3.3, 0.04, 2.95, 0x383c32),
    ...[-1, 1].flatMap(gateLeaf),
    box(-2.1, 0.12, 3.35, 4.2, 0.12, 0.09, 0x51594f, 'iron'),
    ...[-1.3, 1.3].map((x) =>
      box(x, 0.13, 3.12, 0.06, 0.1, 0.3, 0x51594f, 'iron'),
    ),
  ];
}
function gable() {
  return [
    surface(
      [point(-3.5, 0, 4.08), point(3.5, 0, 4.08), point(0, 0, 5.75)],
      0x81705a,
      'sawmillBoard',
    ),
    tube(
      point(-3.5, 0.04, 4.1),
      point(3.5, 0.04, 4.1),
      0.075,
      0x5d503b,
      'sawmillBeam',
    ),
  ];
}

function gateLeaf(side: number) {
  const x = side < 0 ? -1.57 : 0.03;
  return [
    box(x, 0.06, 0.36, 1.54, 0.1, 2.82, 0x76664e, 'sawmillBoard'),
    ...[0.65, 2.8].map((z) =>
      box(x + 0.02, 0.18, z, 1.5, 0.06, 0.12, 0x594b36, 'sawmillBeam'),
    ),
    tube(
      point(side * 1.48, 0.23, 0.7),
      point(side * 0.1, 0.23, 2.8),
      0.045,
      0x62523b,
      'sawmillBeam',
    ),
    box(side * 0.15 - 0.035, 0.23, 1.45, 0.07, 0.06, 0.22, 0x444b43, 'iron'),
  ];
}

function endFrame() {
  return [
    box(-0.11, 0.04, 0.3, 0.22, 0.18, 5.4, 0x443626, 'sawmillBeam'),
    ...[-1, 1].map((side) =>
      tube(
        point(side * 3.28, 0.15, 0.5),
        point(side * 0.13, 0.15, 3.88),
        0.085,
        0x443626,
        'sawmillBeam',
      ),
    ),
  ];
}

function endFacades(side: number) {
  return [
    part(
      `hall:gable:${side}`,
      gable(),
      point(-6 + side * 12.01, 0),
      (-side * Math.PI) / 2,
    ),
    part(
      `hall:end-frame:${side}`,
      endFrame(),
      point(-6 + side * 12.04, 0),
      (-side * Math.PI) / 2,
    ),
  ];
}
