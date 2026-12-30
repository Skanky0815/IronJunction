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
import { badenWideKeys, badenWide } from '../../shared/baden-local';
import { wideVehicle } from '../baden-local';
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
  if (c.key === 'bay313' || c.key === 'bay313cab')
    return ostbahnEditor('bay313', c.cab === 'always');
  if (c.key === 'bay310') return bay310Editor();
  if (c.key === 'sax15') return sax15Editor();
  return defaultWagonAsset(c);
}
function defaultWagonAsset(c: WagonClass): EditorAsset {
  const cabs = wagonVariantOptions(c).brakeCab;
  const variants = cabs.map((cab) => ({
    id: cab ? 'bremserhaus' : 'standard',
    label: cab ? 'Mit Bremserhaus' : 'Standard',
  }));
  const vehicle = (variant: string) =>
    wagonVehicle(
      c,
      { id: `editor-${c.key}`, number: c.mark, owner: 'Asset-Editor' },
      {
        brakeCab: variant === 'bremserhaus' && cabs.includes(true),
        livery: c.liveries?.[0] ?? 'standard',
        weathering: 0,
      },
    );
  const label = `${c.mark} · ${c.name}`;
  const id = `wagen:${c.key}`;
  const asset = readOnly(
    { id, label, mark: c.mark, category: 'wagen', variants },
    vehicle,
  );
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

let cached: EditorAsset[] | null = null;
export function editorCatalogue(): EditorAsset[] {
  if (cached) return cached;
  const wagons = [
    ...wagonClasses.filter((c) => finishedWagon(c) && c.key !== 'pwpost'),
    beerClass,
    esslingenClass,
  ].map(wagonAsset);
  return (cached = [
    pwpostEditorAsset(),
    ...wagons,
    ...wideEditors(),
    bay243Editor(),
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

function wideEditors() {
  return badenWideKeys.map((key) =>
    localEditor(
      readOnly(
        {
          id: 'wagen:' + key,
          label: badenWide[key].name,
          mark: badenWide[key].name,
          category: 'wagen',
          variants: [{ id: 'standard', label: 'Standard' }],
        },
        () => wideVehicle(key),
      ),
      key,
    ),
  );
}
