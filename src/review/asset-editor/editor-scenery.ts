import { placeAssembly } from '../../rendering/modular/assembly';
import type { PlacedPart } from '../../rendering/modular/assembly';
import { placedT3Parts } from '../../rendering/t3-model';
import { placedT11Parts } from '../../rendering/t11-model';
import { placedT161Parts } from '../../rendering/t161-model';
import { placedG3Parts } from '../../rendering/g3-model';
import { placedG81Parts } from '../../rendering/g81-model';
import { placedG10lParts } from '../../rendering/g10l-model';
import { placedP8Parts } from '../../rendering/p8-model';
import { placedS9Parts } from '../../rendering/s9-model';
import { placedS1Parts } from '../../rendering/s1-model';
import { placedPtl } from '../../rendering/ptl-model';
import { placedT18 } from '../../rendering/t18-model';
import { placedVic } from '../../rendering/vic-model';
import { placedS36 } from '../../rendering/s36-model';
import { SIGNAL_BOX_VARIANTS } from '../../rendering/signal-box-layout';
import type { SignalBoxVariant } from '../../rendering/signal-box-layout';
import { placedSignalBoxParts } from '../../rendering/signal-box-model';
import {
  WATER_TOWER_VARIANTS,
  placedWaterTowerParts,
} from '../../rendering/water-tower-model';
import type { WaterTowerVariant } from '../../rendering/water-tower-model';
import {
  ENGINE_SHED_VARIANTS,
  placedEngineShedParts,
} from '../../rendering/engine-shed-model';
import type { EngineShedVariant } from '../../rendering/engine-shed-model';
import {
  SAWMILL_VARIANTS,
  placedSawmillParts,
} from '../../rendering/sawmill-model';
import type { SawmillVariant } from '../../rendering/sawmill-model';
import {
  QUARRY_VARIANTS,
  placedQuarryParts,
} from '../../rendering/quarry-model';
import type { QuarryVariant } from '../../rendering/quarry-model';
import { WORKER_HOUSE_VARIANTS } from '../../rendering/worker-house-layout';
import type { WorkerHouseVariant } from '../../rendering/worker-house-layout';
import { placedWorkerHouseParts } from '../../rendering/worker-house-model';
import { placedBlockPostParts } from '../../rendering/block-post-model';
import { WATER_CRANE } from '../../rendering/water-crane-model';
import { baseAsset } from './editor-base';
import type { EditorAsset, EditorCategory } from './editor-assets';

type Builder = (variant: string) => PlacedPart[];
const LOCOS: [string, string, Builder][] = [
  ['t3', 'T 3', () => placedT3Parts()],
  ['t11', 'T 11', () => placedT11Parts()],
  ['t161', 'T 16.1', () => placedT161Parts()],
  ['g3', 'G 3', () => placedG3Parts()],
  ['g8', 'G 8.1', () => placedG81Parts()],
  ['g10', 'G 10', () => placedG10lParts()],
  ['p8', 'P 8', () => placedP8Parts()],
  ['s9', 'S 9', () => placedS9Parts()],
  ['s1', 'S 1', () => placedS1Parts()],
  ['ptl', 'PtL 2/2 · Glaskasten', () => placedPtl()],
  ['t18', 'T 18', () => placedT18()],
  ['vic', 'Badische VI c', () => placedVic()],
  ['s36', 'S 3/6', () => placedS36()],
];

const keys = (variants: object) =>
  Object.keys(variants).map((id) => ({ id, label: id }));

type Row = [string, string, EditorCategory, object, Builder];
const SCENERY: Row[] = [
  [
    'wasserkran',
    'Wasserkran',
    'kraene',
    { standard: 1 },
    () => placeAssembly(WATER_CRANE, {}),
  ],
  [
    'stellwerk',
    'Stellwerk',
    'bauten',
    SIGNAL_BOX_VARIANTS,
    (v) => placedSignalBoxParts(v as SignalBoxVariant),
  ],
  [
    'blockstelle',
    'Blockstelle',
    'bauten',
    { standard: 1 },
    () => placedBlockPostParts(),
  ],
  [
    'wasserturm',
    'Wasserturm',
    'bauten',
    WATER_TOWER_VARIANTS,
    (v) => placedWaterTowerParts(v as WaterTowerVariant),
  ],
  [
    'lokschuppen',
    'Lokschuppen',
    'bauten',
    ENGINE_SHED_VARIANTS,
    (v) => placedEngineShedParts(v as EngineShedVariant),
  ],
  [
    'saegewerk',
    'Sägewerk',
    'bauten',
    SAWMILL_VARIANTS,
    (v) => placedSawmillParts(v as SawmillVariant),
  ],
  [
    'steinbruch',
    'Steinbruch',
    'bauten',
    QUARRY_VARIANTS,
    (v) => placedQuarryParts(v as QuarryVariant),
  ],
  [
    'arbeiterhaus',
    'Bahnarbeiterhaus',
    'bauten',
    WORKER_HOUSE_VARIANTS,
    (v) => placedWorkerHouseParts(v as WorkerHouseVariant),
  ],
];

export function locoEditorAssets(): EditorAsset[] {
  return LOCOS.map(([key, label, parts]) =>
    baseAsset(
      {
        id: `lok:${key}`,
        label,
        mark: label,
        category: 'loks',
        variants: [{ id: 'standard', label: 'Standard' }],
      },
      parts,
    ),
  );
}

export function sceneryEditorAssets(): EditorAsset[] {
  return SCENERY.map(([id, label, category, variants, parts]) =>
    baseAsset(
      {
        id: `bau:${id}`,
        label,
        mark: label,
        category,
        variants: keys(variants),
      },
      parts,
    ),
  );
}
