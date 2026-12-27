import { definition } from './asset-lab-catalogue';
import type { LabAsset } from './asset-lab-state';
export function projectedObject(a: LabAsset) {
  const object = definition(a.kind).object;
  return (
    PROJECTED_TYPES.includes(object?.type ?? '') ||
    object?.type === 'townHouse' ||
    (object?.type === 'turnout' &&
      /^(study|drive|wire|slip)-/.test(object.variant)) ||
    (object?.type === 'signal' &&
      (object.variant.startsWith('ground') ||
        object.variant.startsWith('semaphore') ||
        object.variant === 'distant'))
  );
}
const PROJECTED_TYPES = [
  'structure',
  'crossing',
  'sleeper',
  'bed',
  'board',
  'marker',
  'platform',
  'station',
  'workerHouse',
  'blockPost',
  'engineShed',
  'signalBox',
  'goods',
  'sawmill',
  'quarry',
  'flowers',
  'switch',
  'tail',
  'tree',
  'forest',
];
