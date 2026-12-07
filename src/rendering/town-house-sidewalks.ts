import { townWorkerSidewalks } from './town-house-worker-infill';
import { stationPavingShapes } from './town-house-station-paving';
import { innSidewalkShapes } from './town-house-inn-sidewalk';
import { urbanGroundShapes } from './town-house-urban-ground';
import { point, type Part } from './modular/assembly';
import { box, surface } from './platform-primitives';
import { TOWN_BLOCKS } from './town-house-settlement';

const CORNER = [
  [554.6, 231],
  [565.5, 231],
  [565.5, 259.5],
  [563, 259.5],
  [563, 235.3],
  [561.2, 233.5],
  [554.6, 233.5],
];
const PAVING = 0xa1a8a6,
  CURB = 0x69716e;
export function townSidewalkParts(): Part[] {
  return [
    {
      id: 'town-sidewalks',
      origin: point(),
      shapes: [
        ...TOWN_BLOCKS.flatMap(blockSidewalk),
        ...urbanGroundShapes(),
        ...townWorkerSidewalks(),
        ...innSidewalkShapes(),
        ...stationPavingShapes(),
        cornerSidewalk(),
        box(565.36, 231, 0.02, 0.14, 28.5, 0.14, CURB, 'townPaving'),
      ],
    },
  ];
}
function blockSidewalk(block: (typeof TOWN_BLOCKS)[number]) {
  const end = block.x + (block.count - 1) * block.dx;
  const left = Math.min(block.x, end) - 5.8,
    width = block.count * 11.6;
  const y = block.angle === 0 ? block.y + 4.2 : block.y - 6.7;
  return [
    box(left, y, 0.02, width, 2.5, 0.1, PAVING, 'townPaving'),
    box(
      left,
      block.angle === 0 ? y + 2.36 : y,
      0.02,
      width,
      0.14,
      0.14,
      CURB,
      'townPaving',
    ),
  ];
}

function cornerSidewalk() {
  return surface(
    CORNER.map(([x, y]) => point(x, y, 0.12)),
    PAVING,
    'townPaving',
  );
}
