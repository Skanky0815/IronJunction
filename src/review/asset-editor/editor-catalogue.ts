import { schwerinNumber } from '../../shared/schwerin';
import { rostockNumber } from '../../shared/rostock-tank';
import { threeAxle } from '../../shared/three-axle-coaches';
import { isPrussianPlatform } from '../../shared/prussian-three-axle';
import { platformEditor } from './editor-prussian-platform';

import { talbots } from '../../shared/el-talbot';
import { isElAb3, elAb3 } from '../../shared/coach-templates';
import { elExpress } from '../../shared/bad-express';
import { isMixed, bayMixed } from '../../shared/bay-mixed';
import { bayCovered } from '../../shared/bay-covered';
import { privateWagon } from '../../shared/private-wagons';
import { bayTankStudies } from '../../shared/bay-tanks';
import { bayTankVehicle } from '../../test-levels/bay-tank-vehicle';
import { topfEditor } from './editor-topf';
import { a2Identity, a2Regions } from '../../shared/a2';
import { railways } from '../../shared/railways';
import { feldNumber } from '../../shared/beer-wagon';
import { saxNStyle } from '../../shared/saxon-n';
import { saxA1Style } from '../../shared/saxon-a1';
import { saxA7Style } from '../../shared/saxon-a7';
import { saxA10Style } from '../../shared/saxon-a10';
import { saxA6Style } from '../../shared/saxon-a6';
import { saxA8Style } from '../../shared/saxon-a8';
import { saxSsmlStyle } from '../../shared/ssml-geometry';
import { saxonTankNumber } from '../../shared/saxon-tanks';
import { gt44EditorAsset } from './editor-gt44';
import { bay243Editor } from './editor-bay243';
import { bay339Editor } from './editor-bay339';
import { bay349Editor } from './editor-bay349';
import { bayBrakeCabEditor } from './editor-bay356';
import { bay358Editor } from './editor-bay358';
import { ostbahnEditor } from './editor-bay313';
import { bay310Editor } from './editor-bay310';
import { sax15Editor } from './editor-sax15';
import {
  itvEditorAsset,
  dxiEditorAsset,
  diiEditorAsset,
  r33EditorAsset,
} from './editor-dxi';
import { localEditor } from './editor-local';

import { wagonClasses } from '../../simulation/wagon-classes';
import { beerClass, esslingenClass } from '../../simulation/beer-class';
import type { WagonClass } from '../../simulation/wagon-classes';
import { finishedWagon } from '../../simulation/finished-vehicles';
import { wagonVehicle } from '../../simulation/wagon-vehicles';
import { wagonVariantOptions } from '../../simulation/vehicle-variants';
import { vehicleEntry } from '../../rendering/vehicle-catalog';
import { LAB_CATALOGUE } from '../asset-lab-catalogue';
import type { Definition } from '../asset-lab-catalogue';
import { pwpostEditorAsset } from './editor-assets';
import { baseAsset } from './editor-base';
import { locoEditorAssets, sceneryEditorAssets } from './editor-scenery';
import type { EditorAsset, EditorCategory } from './editor-assets';
import type { Vehicle } from '../../shared/types';

function readOnly(
  a: Pick<EditorAsset, 'id' | 'label' | 'mark' | 'category' | 'variants'>,
  vehicle?: (variant: string) => Vehicle,
): EditorAsset {
  const has = vehicle && vehicleEntry(vehicle(a.variants[0].id))?.parts;
  const parts = (variant: string) => {
    const v = vehicle!(variant);
    return vehicleEntry(v)?.parts?.(v) ?? [];
  };
  return baseAsset(a, has ? parts : null, vehicle);
}

function wagonAsset(c: WagonClass): EditorAsset {
  if (c.key === 'bay351' || c.key === 'bay356') return bayBrakeCabEditor(c.key);
  if (c.key === 'bay339' || c.key === 'bay339cab')
    return bay339Editor(c.cab === 'always');
  if (c.key === 'bay349') return bay349Editor();
  if (c.key === 'bay358') return bay358Editor();
  if (c.key === 'bay309' || c.key === 'bay309cab')
    return ostbahnEditor('bay309', c.cab === 'always');
  return otherWagonAsset(c);
}
function otherWagonAsset(c: WagonClass): EditorAsset {
  if (c.key.startsWith('sax416'))
    return ostbahnEditor('sax416', c.key === 'sax416cab');
  if (c.key.startsWith('sax322'))
    return ostbahnEditor('sax322', c.key === 'sax322cab');
  if (c.key === 'sax316gm98' || c.key === 'sax316gm00')
    return ostbahnEditor(c.key, false);
  if (c.key.startsWith('eloqr'))
    return ostbahnEditor('eloqr', c.key === 'eloqrcab');
  if (c.key.startsWith('elgm'))
    return ostbahnEditor('elgm', c.cab === 'always');
  if (c.key.startsWith('sax316gm'))
    return ostbahnEditor('sax316gm', c.cab === 'always');
  if (c.key.startsWith('sax316'))
    return ostbahnEditor('sax316', c.key === 'sax316cab');
  if (c.key.startsWith('sax349'))
    return ostbahnEditor('sax349', c.key === 'sax349cab');
  if (c.key.startsWith('sax484'))
    return ostbahnEditor('sax484', c.key === 'sax484cab');
  if (c.key.startsWith('sax447'))
    return ostbahnEditor('sax447', c.key === 'sax447cab');
  if (c.key === 'seg' || c.key === 'segcab')
    return ostbahnEditor('seg', c.cab === 'always');
  return bavarianWagonAsset(c);
}
function bavarianWagonAsset(c: WagonClass) {
  if (c.key.startsWith('mffeg'))
    return ostbahnEditor('mffeg', c.cab === 'always');
  if (c.key.startsWith('mffen'))
    return ostbahnEditor('mffen', c.cab === 'always');
  if (c.key.startsWith('bay258'))
    return ostbahnEditor('bay258', c.cab === 'always');
  if (c.key.startsWith('bay301'))
    return ostbahnEditor('bay301', c.cab === 'always');
  if (c.key === 'bay313' || c.key === 'bay313cab')
    return ostbahnEditor('bay313', c.cab === 'always');
  if (c.key === 'bay310') return bay310Editor();
  if (c.key === 'sax15') return sax15Editor();
  return defaultWagonAsset(c);
}
function wagonVariants(c: WagonClass, cabs: boolean[]) {
  const regions = c.key === 'g' ? a2Regions : [];
  return [
    ...cabs.map((cab) => ({
      id: cab ? 'bremserhaus' : 'standard',
      label: cab ? 'Mit Bremserhaus' : 'Standard',
    })),
    ...(c.key === 'kessel'
      ? bayTankStudies.map((t) => ({ id: t.id, label: t.model }))
      : []),
    ...regions.map((id) => ({
      id,
      label: railways[id] + ' · ' + a2Identity(id).number,
    })),
  ];
}

function editorWagonVehicle(c: WagonClass) {
  const cabs = wagonVariantOptions(c).brakeCab;
  return (variant: string) =>
    wagonVehicle(
      c,
      {
        id: `editor-${c.key}`,
        ...(c.key === 'g' &&
        (variant === 'mecklenburg' || variant === 'oldenburg')
          ? a2Identity(variant)
          : { number: editorNumber(c) }),
        owner: 'Asset-Editor',
      },
      {
        brakeCab: variant === 'bremserhaus' && cabs.includes(true),
        livery: c.liveries?.[0] ?? 'standard',
        weathering: 0,
      },
    );
}
function defaultWagonAsset(c: WagonClass): EditorAsset {
  const vehicle = editorWagonVehicle(c);
  const cabs = wagonVariantOptions(c).brakeCab;
  const basics = {
    label: `${c.mark} · ${c.name}`,
    id: `wagen:${c.key}`,
    mark: c.mark,
  };
  const asset = readOnly(
    { ...basics, category: 'wagen', variants: wagonVariants(c, cabs) },
    (id) => {
      const t = c.key === 'kessel' && bayTankStudies.find((t) => t.id === id);
      return t ? bayTankVehicle(t) : vehicle(id);
    },
  );
  if (c.key === 'mffed3i' || isPrussianPlatform(c.key))
    return platformEditor(asset, c.key);
  return localEditor(asset, c.key);
}

const LAB_CATEGORY: Partial<Record<Definition['category'], EditorCategory>> = {
  crane: 'kraene',
  scenery: 'bauten',
  track: 'gleis',
  nature: 'natur',
};

function labAssets(): EditorAsset[] {
  return Object.entries(LAB_CATALOGUE).flatMap(([id, d]) => {
    const category = LAB_CATEGORY[d.category];
    if (!category) return [];
    const variants = [{ id: 'standard', label: 'Standard' }];
    return [
      readOnly({
        id: `lab:${id}`,
        label: d.label,
        mark: d.label,
        category,
        variants,
      }),
    ];
  });
}

import { isSaloon, saloons } from '../../shared/three-axle-coaches';

import { oldCars } from '../../simulation/wagon-classes-oldenburg';
let cached: EditorAsset[] | null = null;
export function editorCatalogue(): EditorAsset[] {
  if (cached) return cached;
  const wagons = [
    ...wagonClasses.filter(
      (c) => finishedWagon(c) && !privateWagon(c.model) && c.key !== 'pwpost',
    ),
    beerClass,
    esslingenClass,
  ].map(wagonAsset);
  return (cached = [
    pwpostEditorAsset(),
    ...wagons,
    bay243Editor(),
    topfEditor(),

    ...locoEditorAssets(),
    itvEditorAsset(),
    gt44EditorAsset(),
    diiEditorAsset(),
    r33EditorAsset(),
    dxiEditorAsset(),
    ...sceneryEditorAssets(),
    ...labAssets(),
  ]);
}
export const editorAsset = (id: string) =>
  editorCatalogue().find((a) => a.id === id) ?? editorCatalogue()[0];

function editorNumber(c: WagonClass) {
  if (isPrussianPlatform(c.key)) return threeAxle[c.key].number;
  if (isSaloon(c.key)) return saloons[c.key].number;
  if (c.key === 'oldPost' || c.key === 'oldC' || c.key === 'oldABC')
    return oldCars[c.key].number;
  if (c.key === 'goe16614' || c.key === 'mffe4920')
    return c.key.replace(/^\D+/, '');
  const talbot = talbots.find((t) => t.key === c.key);
  if (talbot) return talbot.number;
  if (c.key === 'el073') return '1204';
  if (isElAb3(c.key)) return elAb3[c.key].number;
  if (c.key === 'elPp04' || c.key === 'elAbb97') return elExpress[c.key].number;
  if (isMixed(c.key)) return bayMixed[c.key].number;
  if (c.key === 'feld7249') return feldNumber();
  return (
    bayCovered(c.model)?.number ??
    saxNStyle(c.model)?.number ??
    saxA1Style(c.model)?.number ??
    saxA10Style(c.model)?.number ??
    saxA7Style(c.model)?.number ??
    saxA6Style(c.model)?.number ??
    saxA8Style(c.model)?.number ??
    saxSsmlStyle(c.model) ??
    schwerinNumber(c.key) ??
    rostockNumber(c.key) ??
    saxonTankNumber(c.key, 1) ??
    c.mark
  );
}
