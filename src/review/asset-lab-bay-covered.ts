import { bayCoveredTypes, type BayCovered } from '../shared/bay-covered';
import { bayCoveredVehicle } from '../test-levels/bay-covered-vehicle';
import type { Definition } from './asset-lab-catalogue';
import type { LabAsset, LabPreviewState } from './asset-lab-state';
import type { PreviewSpec } from './asset-lab-preview-model';
import { placedBayCovered } from '../rendering/bay-covered';

export const bayCoveredSetup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'baymilch';
const views = ['model', 'side', 'section'] as const;
const kind = (t: BayCovered, v: string) => 'nm:bay-' + t.id + '-' + v;
export function bayCoveredCatalogue(): Record<string, Definition> {
  const defs: Record<string, Definition> = {};
  for (const t of bayCoveredTypes)
    for (const v of views)
      defs[kind(t, v)] = {
        label:
          t.model +
          ' · München ' +
          t.number +
          { model: '', side: ' · Seite', section: ' · Dachschnitt' }[v],
        prefix: t.cab ? 'NM' : 'GK',
        category: 'vehicle',
        object: { type: 'nm', variant: v },
        vehicle: () => bayCoveredVehicle(t),
      };
  return defs;
}
export function bayCoveredDefaults(): LabAsset[] {
  return [
    ...bayCoveredTypes.flatMap((t, i) =>
      [...views, 'model'].map((v, j) => ({
        id: (i ? 'N' : 'G') + (j + 1),
        kind: kind(t, v),
        angle: [0.29, 0, -0.21, Math.PI + 0.29][j],
        x: i ? 6.6 : -6.6,
        y: -11 + 6.6 * j,
      })),
    ),
    { id: 'REF', kind: 'interlocking', x: 0, y: 16, angle: 0 },
  ];
}
export const bayCoveredPreview: PreviewSpec = {
  kind: 'vehicle',
  title: 'Schiebetüren und Milchkannen',
  duration: 8,
  states: [
    { value: 'doorLeft', label: 'Links öffnen' },
    { value: 'doorRight', label: 'Rechts öffnen' },
    { value: 'rolling', label: 'Fahrt' },
    { value: 'reverseRolling', label: 'Rückfahrt' },
  ],
};
export function bayCoveredScene(
  t: BayCovered,
  a: LabAsset,
  preview: LabPreviewState,
) {
  const cut = a.kind.endsWith('section'),
    time = preview.elapsed ?? 0;
  const rolling =
    preview.value === 'rolling' || preview.value === 'reverseRolling';
  const side = preview.value === 'doorLeft' ? -1 : 1;
  const open = rolling ? 0 : Math.max(0, Math.min(time / 2, 1, (8 - time) / 2));
  return placedBayCovered(
    t,
    a.angle,
    side,
    open,
    cut,
    cut || open > 0 ? 3 : 0,
    rolling ? time * (preview.value === 'rolling' ? 5 : -5) : 0,
  );
}
