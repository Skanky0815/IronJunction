import {
  COAL_BANSEN as BANSEN,
  COAL_STAGE as STAGE,
  COAL_FOUNDATION,
} from './coal-bunker-structure';
import {
  mastDetails,
  winchCrank,
  jibDetails,
  huntDetails,
} from './coal-crane-details';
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
import type { Point } from '../shared/types';
import type { CoalFrame } from './coal-bunker-state';
export const COAL_CRANE_REACH = 4.2;
const IRON = 0x50534f;
export function bunkerParts(fill: number, offset: Point = point()): Part[] {
  return [
    { ...BANSEN, origin: point(offset.x, offset.y) },
    {
      id: 'coal-stock',
      parent: 'bansen',
      origin: point(),
      shapes: [
        ...coalPile(-7.75, -6.2, 3, 4.4, fill),
        ...coalPile(-4.25, -6.2, 2.8, 4.4, fill),
      ],
    },
    STAGE,
  ];
}
const CRANE_PARTS: Part[] = [
  COAL_FOUNDATION,
  {
    id: 'mast',
    parent: 'foundation',
    origin: point(0, 0, 1.3),
    shapes: [
      tube(point(), point(0, 0, 4.3), 0.12, IRON, 'iron'),
      box(-0.32, -0.3, 1.1, 0.64, 0.6, 0.5, IRON, 'iron'),
      ...mastDetails(),
    ],
  },
  {
    id: 'jib',
    parent: 'mast',
    origin: point(0, 0, 4.1),
    drive: 'swing',
    shapes: [
      tube(point(), point(COAL_CRANE_REACH, 0, 0), 0.09, IRON, 'iron'),
      tube(
        point(-1.2, 0, -0.7),
        point(COAL_CRANE_REACH, 0, 0),
        0.055,
        IRON,
        'iron',
      ),
      tube(point(-1.2, 0, -0.7), point(), 0.065, IRON, 'iron'),
      ...jibDetails(COAL_CRANE_REACH),
    ],
    anchors: { pulley: point(COAL_CRANE_REACH, 0, 0) },
  },
];
export function coalBunkerParts(
  frame: CoalFrame,
  fill: number,
  bunkerOffset?: Point,
) {
  const ropeHeight = 5.4 - frame.bucketZ;
  const hunt: Part = {
    id: 'hunt',
    parent: 'jib',
    origin: point(COAL_CRANE_REACH, 0, -ropeHeight),
    shapes: [
      ...huntSurfaces(frame.tilt, frame.loaded),
      ...huntWheels(frame.tilt),
      ...huntDetails(frame.tilt),
    ],
    anchors: { outlet: tipPoint(point(0.55, 0, -0.1), frame.tilt) },
  };
  const rope = suspension(ropeHeight);
  const model: Assembly = {
    id: 'small-hand-coaling-prototype',
    parts: [...bunkerParts(fill, bunkerOffset), ...CRANE_PARTS, rope, hunt],
  };
  const parts = placeAssembly(model, { swing: frame.angle });
  const mast = parts.find((p) => p.id === 'mast')!;
  mast.shapes = [...mast.shapes, ...winchCrank(frame.bucketZ * 8)];
  return parts;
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
