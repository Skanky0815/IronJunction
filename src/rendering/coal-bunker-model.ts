import { point, placeAssembly } from './modular/assembly';
import type { Assembly, Part } from './modular/assembly';
import {
  coalBox as box,
  coalTube as tube,
  coalPile,
  huntSurfaces,
  huntWheels,
  tipPoint,
} from './coal-bunker-geometry';
import type { CoalFrame } from './coal-bunker-state';
export const COAL_CRANE_REACH = 4.2;
const IRON = 0x46584e,
  WOOD = 0x80795e;
const BANSEN: Part = {
  id: 'bansen',
  origin: point(),
  shapes: [
    box(-8, -6.5, 0, 7, 5, 0.18, 0x93917d),
    box(-8, -6.5, 0.18, 7, 0.2, 1.3, WOOD),
    box(-8, -6.5, 0.18, 0.2, 5, 1.3, WOOD),
    box(-1.2, -6.5, 0.18, 0.2, 5, 1.3, WOOD),
    box(-4.6, -6.5, 0.18, 0.18, 4, 1.3, WOOD),
  ],
};
const STAGE: Part = {
  id: 'loading-stage',
  origin: point(0, -4.2),
  shapes: [
    box(-0.75, -0.8, 0, 1.5, 1.6, 1.5, 0x8c8773),
    box(-0.85, -0.9, 1.5, 1.7, 1.8, 0.12, WOOD),
    ...Array.from({ length: 6 }, (_, i) =>
      box(0.85 + i * 0.3, -0.6, 0, 0.3, 1.2, 1.5 - i * 0.25, WOOD),
    ),
  ],
};
function bunkerParts(fill: number): Part[] {
  return [
    BANSEN,
    {
      id: 'coal-stock',
      parent: 'bansen',
      origin: point(),
      shapes: [
        ...coalPile(-7.75, -6.2, 3, 4.4, 1.2 * fill),
        ...coalPile(-4.25, -6.2, 2.8, 4.4, 1.2 * fill),
      ],
    },
    STAGE,
  ];
}
const CRANE_PARTS: Part[] = [
  {
    id: 'foundation',
    origin: point(),
    shapes: [
      box(-0.7, -0.7, 0, 1.4, 1.4, 0.2, 0x97917b),
      box(-0.45, -0.45, 0.2, 0.9, 0.9, 1.1, 0x8a8167),
    ],
  },
  {
    id: 'mast',
    parent: 'foundation',
    origin: point(0, 0, 1.3),
    shapes: [
      tube(point(), point(0, 0, 4.3), 0.12, IRON),
      box(-0.32, -0.3, 1.1, 0.64, 0.6, 0.5, IRON),
      tube(point(-0.45, 0, 1.3), point(-0.45, 0, 1.65), 0.04, WOOD),
    ],
  },
  {
    id: 'jib',
    parent: 'mast',
    origin: point(0, 0, 4.1),
    drive: 'swing',
    shapes: [
      tube(point(), point(COAL_CRANE_REACH, 0, 0), 0.09, IRON),
      tube(point(-1.2, 0, -0.7), point(COAL_CRANE_REACH, 0, 0), 0.055, IRON),
      tube(point(-1.2, 0, -0.7), point(), 0.065, IRON),
    ],
    anchors: { pulley: point(COAL_CRANE_REACH, 0, 0) },
  },
];
export function coalBunkerParts(frame: CoalFrame, fill: number) {
  const ropeHeight = 5.4 - frame.bucketZ;
  const hunt: Part = {
    id: 'hunt',
    parent: 'jib',
    origin: point(COAL_CRANE_REACH, 0, -ropeHeight),
    shapes: [
      ...huntSurfaces(frame.tilt, frame.loaded),
      ...huntWheels(frame.tilt),
    ],
    anchors: { outlet: tipPoint(point(0.55, 0, -0.1), frame.tilt) },
  };
  const rope = suspension(ropeHeight);
  const model: Assembly = {
    id: 'small-hand-coaling-prototype',
    parts: [...bunkerParts(fill), ...CRANE_PARTS, rope, hunt],
  };
  return placeAssembly(model, { swing: frame.angle });
}

function suspension(ropeHeight: number): Part {
  return {
    id: 'rope',
    parent: 'jib',
    origin: point(COAL_CRANE_REACH),
    shapes: [
      tube(point(), point(0, 0, -ropeHeight), 0.025, 0x797667),
      tube(
        point(0, 0, -ropeHeight),
        point(0, -0.4, -ropeHeight - 0.1),
        0.025,
        IRON,
      ),
      tube(
        point(0, 0, -ropeHeight),
        point(0, 0.4, -ropeHeight - 0.1),
        0.025,
        IRON,
      ),
    ],
  };
}
