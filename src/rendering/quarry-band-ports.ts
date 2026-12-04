import { point } from './modular/assembly';
import type { Part } from './modular/assembly';
import { box } from './platform-primitives';
export function quarryBandPorts(): Part[] {
  return [
    port('intake', point(-21.025, -12.03), Math.PI / 2, 3.8, 1.8),
    port('outlet', point(-12.975, -12.23), -Math.PI / 2, 4.85, 1.7),
  ];
}
function port(
  id: string,
  origin: Part['origin'],
  yaw: number,
  z: number,
  height: number,
): Part {
  return {
    id: `quarry:opening:band-port:${id}`,
    parent: 'quarry',
    origin,
    yaw,
    anchors: { opening: point(0, 0, z + height / 2) },
    shapes: openingShapes(z, height),
  };
}

function openingShapes(z: number, height: number) {
  return [
    box(-1.05, 0, z, 2.1, 0.025, height, 0x292c25),
    ...[-1, 1].map((side) =>
      box(
        side * 1.05 - 0.06,
        0.03,
        z - 0.06,
        0.12,
        0.12,
        height + 0.12,
        0x4b3b28,
        'sawmillBeam',
      ),
    ),
    ...[z - 0.06, z + height].map((h) =>
      box(-1.11, 0.03, h, 2.22, 0.12, 0.12, 0x4b3b28, 'sawmillBeam'),
    ),
  ];
}
