import { p8Models } from '../../shared/p8-geometry';
import {
  placedP31MParts,
  placedP2MParts,
} from '../../rendering/p2-mecklenburg';
import { g3Finish } from '../../rendering/g3-livery';
import { g81Finish } from '../../rendering/g81-livery';
import { elFinish } from '../../rendering/elsass-freight';
import {
  placedS101El,
  placedBorries,
  placedS3El,
  placedS4El,
  placedS5El,
} from '../../rendering/s3-elsass';
import { T161_EL } from '../../shared/t161-geometry';
import { regionalKeys, t3Regions } from '../../shared/t3-regional';
import { placedVib } from '../../rendering/vib-model';
import { placedWt5 } from '../../rendering/wt5-model';
import { placedXviiih } from '../../rendering/xviiih-model';
import { placedBay55 } from '../../rendering/bay55-model';
import { placedG34h } from '../../rendering/g34h-model';
import { placedP35n } from '../../rendering/p35n-model';
import { passengerDrawing } from '../../rendering/p42-liveries';
import { earlyModels, earlyTypes } from '../../shared/g12-family';
import { earlyParts } from '../../rendering/g12-drawing';
import { p8Finish } from '../../rendering/p8-livery';
import { ptlModels } from '../../shared/ptl-geometry';
import { g12Model } from '../../shared/g12-family';
import { regionalModel, modelRegions } from '../../rendering/g12-liveries';
import { placeAssembly } from '../../rendering/modular/assembly';
import type { PlacedPart } from '../../rendering/modular/assembly';
import { placedT3Parts } from '../../rendering/t3-model';
import { placedT11Parts } from '../../rendering/t11-model';
import { placedT161Parts } from '../../rendering/t161-model';
import { placedG3Parts } from '../../rendering/g3-model';
import { placedG81Parts } from '../../rendering/g81-model';
import { placedG12Parts } from '../../rendering/g12-model';
import { placedG10El } from '../../rendering/g10l-drawing';
import { placedG10lParts } from '../../rendering/g10l-model';
import { placedP8Parts } from '../../rendering/p8-model';
import { placedS9Parts } from '../../rendering/s9-model';
import * as single from '../../rendering/s1-model';
import {
  placedS3Parts,
  placedS4Parts,
  placedS6Parts,
  placedS10Parts,
  placedS102Parts,
  placedS101Parts,
  placedP42Parts,
  placedVIIIV1Parts,
  placedS2Parts,
  placedS7Parts,
  placedP7Parts,
  placedP10Parts,
  placedP6Parts,
  placedXIIH2Parts,
  placedP41Parts,
  placedP41OParts,
  placedS52OParts,
  placedS3OParts,
  placedS52Parts,
  placedS51Parts,
} from '../../rendering/s3-model';
import { ptlModel } from '../../rendering/ptl-prussian';
import { t18Variant } from '../../rendering/t18-variant';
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
const T18_EL = 'Elsaß-Lothringische T 18';
const LOCOS: [string, string, Builder][] = [
  ['t3', 'T 3', () => placedT3Parts()],
  ...regionalKeys.map((key): [string, string, Builder] => [
    key,
    t3Regions[key].model,
    () => placedT3Parts(0, false, key),
  ]),
  [
    't12el',
    'Elsaß-Lothringische T 12',
    () => placedT11Parts(0, false, undefined, 't12el'),
  ],
  [
    't9el',
    'Elsaß-Lothringische T 9.3',
    () => placedT11Parts(0, false, undefined, 't9el'),
  ],
  [
    't9w',
    'Württembergische T 9',
    () => placedT11Parts(0, false, undefined, 't9w'),
  ],
  [
    't4m',
    'Mecklenburgische T 4',
    () => placedT11Parts(0, false, undefined, 't4m'),
  ],
  [
    'sivt',
    'Sächsische IV T',
    () => placedT11Parts(0, false, undefined, 'sivt'),
  ],
  ['svt', 'Sächsische V T', () => placedT11Parts(0, false, undefined, 'svt')],
  [
    'xiht',
    'Sächsische XI HT',
    () => placedT11Parts(0, false, undefined, 'xiht'),
  ],
  ['t43', 'Preußische T 4.3', () => placedT11Parts(0, false, undefined, 't43')],
  ['t42', 'Preußische T 4.2', () => placedT11Parts(0, false, undefined, 't42')],
  ['t41', 'Preußische T 4.1', () => placedT11Parts(0, false, undefined, 't41')],
  ['t2', 'Preußische T 2', () => placedT11Parts(0, false, undefined, 't2')],
  ['t1', 'Preußische T 1', () => placedT11Parts(0, false, undefined, 't1')],
  ['t0', 'Preußische T 0', () => placedT11Parts(0, false, undefined, 't0')],
  ['t20', 'Preußische T 20', () => placedT11Parts(0, false, undefined, 't20')],
  [
    't16el',
    'Elsaß-Lothringische T 16',
    () => placedT11Parts(0, false, undefined, 't16el'),
  ],
  ['t16', 'Preußische T 16', () => placedT11Parts(0, false, undefined, 't16')],
  ['t15', 'Preußische T 15', () => placedT11Parts(0, false, undefined, 't15')],
  [
    't141',
    'Preußische T 14.1',
    () => placedT11Parts(0, false, undefined, 't141'),
  ],
  ['t14', 'Preußische T 14', () => placedT11Parts(0, false, undefined, 't14')],
  [
    't14el',
    'Elsaß-Lothringische T 14',
    () => placedT11Parts(0, false, undefined, 't14el'),
  ],
  ['t10', 'Preußische T 10', () => placedT11Parts(0, false, undefined, 't10')],
  ['t8', 'Preußische T 8', () => placedT11Parts(0, false, undefined, 't8')],
  ['t7', 'Preußische T 7', () => placedT11Parts(0, false, undefined, 't7')],
  ['t6', 'Preußische T 6', () => placedT11Parts(0, false, undefined, 't6')],
  ['t52', 'Preußische T 5.2', () => placedT11Parts(0, false, undefined, 't52')],
  [
    't51o',
    'Oldenburgische T 5.1',
    () => placedT11Parts(0, false, undefined, 't51o'),
  ],
  ['t51', 'Preußische T 5.1', () => placedT11Parts(0, false, undefined, 't51')],
  ['t91', 'Preußische T 9.1', () => placedT11Parts(0, false, undefined, 't91')],
  ['t92', 'Preußische T 9.2', () => placedT11Parts(0, false, undefined, 't92')],
  [
    't131p',
    'Preußische T 13.1 · Königsberg 7910',
    () => placedT11Parts(0, false, undefined, 't131p'),
  ],
  [
    't131',
    'Oldenburgische T 13.1',
    () => placedT11Parts(0, false, undefined, 't131'),
  ],
  ['t13', 'Preußische T 13', () => placedT11Parts(0, false, undefined, 't13')],
  [
    't13o',
    'Oldenburgische T 13',
    () => placedT11Parts(0, false, undefined, 't13o'),
  ],
  [
    't13el',
    'Elsaß-Lothringische T 13',
    () => placedT11Parts(0, false, undefined, 't13el'),
  ],
  ['t11', 'T 11', () => placedT11Parts()],
  [
    't12',
    'T 12 · Berlin 8703',
    () => placedT11Parts(0, false, undefined, 't12'),
  ],
  [
    't93',
    'T 9.3 · Halle 7081',
    () => placedT11Parts(0, false, undefined, 't93'),
  ],
  [
    't161el',
    T161_EL.model,
    () => placedT161Parts(0, false, 0, undefined, true),
  ],
  ['t161', 'T 16.1', () => placedT161Parts()],
  [
    'g3-elsass',
    'E.L. · G 3',
    () => elFinish(placedG3Parts(0, 'model', undefined, 'elsass')),
  ],
  [
    'g81-mecklenburg',
    'M.F.F.E. · G 8.1',
    () => g81Finish(placedG81Parts(), 'mecklenburg'),
  ],
  ['g81-elsass', 'E.L. · G 8.1', () => elFinish(placedG81Parts())],
  [
    'g3-mecklenburg',
    'M.F.F.E. · G 3',
    () =>
      g3Finish(
        placedG3Parts(0, 'model', undefined, 'mecklenburg'),
        'mecklenburg',
      ),
  ],
  ['g3', 'G 3', () => placedG3Parts()],
  ['g71', 'G 7.1 · 3 T 12', () => placedG81Parts(0, 'model', 'g71')],
  ['g72', 'G 7.2 · 3 T 12', () => placedG81Parts(0, 'model', 'g72')],
  ['g73', 'G 7.3 · 3 T 12', () => placedG81Parts(0, 'model', 'g73')],
  ['g82', 'G 8.2 · 3 T 16,5', () => placedG81Parts(0, 'model', 'g82')],
  ['g83', 'G 8.3 · 3 T 20', () => placedG81Parts(0, 'model', 'g83')],
  ['g9', 'G 9 · 3 T 12', () => placedG81Parts(0, 'model', 'g9')],
  ['g80', 'G 8 · 3 T 12', () => placedG81Parts(0, 'model', true)],
  ['g8', 'G 8.1', () => placedG81Parts()],
  ...earlyModels.map((key): [string, string, Builder] => [
    key,
    earlyTypes[key].model,
    () => earlyParts(key)(),
  ]),
  ['g12', 'Preußische G 12', () => placedG12Parts()],
  ...modelRegions.map((r): [string, string, Builder] => [
    'g12-' + r,
    g12Model(r),
    () => regionalModel(r).placed(),
  ]),
  ['g10-elsass', 'E.L. · G 10', () => placedG10El()],
  ['g10', 'G 10', () => placedG10lParts()],
  ...(['preussen', 'mecklenburg', 'oldenburg', 'baden'] as const).map(
    (region): [string, string, Builder] => [
      region === 'preussen' ? 'p8' : 'p8-' + region,
      region === 'oldenburg' ? 'P 8 · Oldenburg 1922' : p8Models[region],
      () => p8Finish(placedP8Parts(), region),
    ],
  ),
  ['s9', 'S 9', () => placedS9Parts()],
  ['p31', 'P 3.1', () => single.placedP31Parts()],
  ['p31m', 'M.F.F.E. · P 3.1', () => placedP31MParts()],
  ['p2m', 'M.F.F.E. · P 2', () => placedP2MParts()],
  ['g1', 'G 1', () => single.placedG1Parts()],
  ['g2', 'G 2', () => single.placedG2Parts()],
  ['g41', 'G 4.1', () => single.placedG41Parts()],
  ['g42', 'G 4.2', () => single.placedG42Parts()],
  ['g51', 'G 5.1', () => single.placedG51Parts()],
  ['g54', 'G 5.4', () => single.placedG54Parts()],
  ['p1', 'P 1', () => single.placedP1Parts()],
  ['p2', 'P 2', () => single.placedP2Parts()],
  ['p32', 'P 3.2', () => single.placedP32Parts()],
  ['s1', 'S 1', () => single.placedS1Parts()],
  ['s3', 'S 3', () => placedS3Parts()],
  ['s4', 'S 4', () => placedS4Parts()],
  ['s6', 'S 6', () => placedS6Parts()],
  ['s102', 'S 10.2', () => placedS102Parts()],
  ['s10', 'S 10', () => placedS10Parts()],
  ['s101', 'S 10.1', () => placedS101Parts()],
  ['p42', 'P 4.2', () => placedP42Parts()],
  ['p42m', 'Mecklenburgische VII', () => passengerDrawing('p42m')[0]()],
  ['p42o', 'Oldenburgische P 4.2', () => passengerDrawing('p42o')[0]()],
  ['viiiv1', 'VIII V1', () => placedVIIIV1Parts()],
  ['s2', 'S 2', () => placedS2Parts()],
  ['s7', 'S 7', () => placedS7Parts()],
  ['p7', 'P 7', () => placedP7Parts()],
  ['p10', 'P 10', () => placedP10Parts()],
  ['p6', 'P 6', () => placedP6Parts()],
  ['xiih2', 'XII H2', () => placedXIIH2Parts()],
  ['p41', 'P 4.1', () => placedP41Parts()],
  ['p41o', 'Oldenburg · P 4.1', () => placedP41OParts()],
  ['s52o', 'Oldenburg · S 5.2', () => placedS52OParts()],
  ['s101b', 'E.L. · S 10.1 · 1105', () => placedBorries()],
  ['s101el', 'E.L. · S 10.1', () => placedS101El()],
  ['s4el', 'E.L. · S 4', () => placedS4El()],
  ['s3el', 'E.L. · S 3', () => placedS3El()],
  ['s3o', 'Oldenburg · S 3', () => placedS3OParts()],
  ['s52', 'S 5.2', () => placedS52Parts()],
  ['s5el', 'E.L. · S 5', () => placedS5El()],
  ['s51', 'S 5.1', () => placedS51Parts()],
  ['ptl', ptlModels.bayern, () => ptlModel(ptlModels.bayern)()],
  ['ptl-preussen', ptlModels.preussen, () => ptlModel(ptlModels.preussen)()],
  ['t18-elsass', T18_EL, () => t18Variant('elsass').placed()],
  ['t18', 'Preußische T 18', () => t18Variant('preussen').placed()],
  [
    't18-wuerttemberg',
    'Württembergische T 18',
    () => t18Variant('wuerttemberg').placed(),
  ],
  ['vib', 'Badische VI b', () => placedVib()],
  ['wt5', 'Württembergische T 5', () => placedWt5()],
  ['vic', 'Badische VI c', () => placedVic()],
  ['xviiih', 'XVIII H', () => placedXviiih()],
  ['bay55', 'G 5/5', () => placedBay55()],
  ['g34h', 'G 3/4 H', () => placedG34h()],
  ['p35n', 'P 3/5 N', () => placedP35n()],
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
  const variants = [{ id: 'standard', label: 'Standard' }];
  return LOCOS.map(([key, label, parts]) =>
    baseAsset(
      {id: `lok:${key}`,label,mark:label,category:'loks',variants},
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
