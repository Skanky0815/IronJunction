import { wagonClasses } from '../../simulation/wagon-classes';
import type { WagonClass } from '../../simulation/wagon-classes';
import {
  finishedLocomotive,
  finishedWagon,
} from '../../simulation/finished-vehicles';
import { locomotiveClasses } from '../../simulation/locomotive-classes';
import { wagonVehicle } from '../../simulation/wagon-vehicles';
import { wagonVariantOptions } from '../../simulation/vehicle-variants';
import { vehicleEntry } from '../../rendering/vehicle-catalog';
import { LAB_CATALOGUE } from '../asset-lab-catalogue';
import type { Definition } from '../asset-lab-catalogue';
import { pwpostEditorAsset, WAGON_BUDGET } from './editor-assets';
import type { EditorAsset, EditorCategory } from './editor-assets';
import type { Vehicle } from '../../shared/types';

const readOnly = (
  a: Pick<EditorAsset, 'id' | 'label' | 'mark' | 'category' | 'variants'>,
  vehicle?: (variant: string) => Vehicle,
): EditorAsset => {
  const parts = vehicle && vehicleEntry(vehicle(a.variants[0].id))?.parts;
  return {
    ...a,
    budget: a.category === 'wagen' ? WAGON_BUDGET : null,
    editable: false,
    available: !!parts,
    editableParts: [],
    partPrefix: '',
    vehicle,
    parts: (variant) => {
      const v = vehicle?.(variant);
      return (v && vehicleEntry(v)?.parts?.(v)) || [];
    },
    anchors: () => ({}),
    states: [],
    figures: {},
  };
};

function wagonAsset(c: WagonClass): EditorAsset {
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
  return readOnly(
    { id, label, mark: c.mark, category: 'wagen', variants },
    vehicle,
  );
}

function locoAssets(): EditorAsset[] {
  return locomotiveClasses.filter(finishedLocomotive).map((c) =>
    readOnly({
      id: `lok:${c.key}`,
      label: c.short,
      mark: c.short,
      category: 'loks',
      variants: [{ id: 'standard', label: 'Standard' }],
    }),
  );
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
  const wagons = wagonClasses
    .filter((c) => finishedWagon(c) && c.key !== 'pwpost')
    .map(wagonAsset);
  return (cached = [
    pwpostEditorAsset(),
    ...wagons,
    ...locoAssets(),
    ...labAssets(),
  ]);
}
export const editorAsset = (id: string) =>
  editorCatalogue().find((a) => a.id === id) ?? editorCatalogue()[0];
