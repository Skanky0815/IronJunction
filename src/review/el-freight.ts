import type { Definition } from './asset-lab-catalogue';
import type { LabAsset } from './asset-lab-state';
import { elGoodsPreview } from './g10l-vehicle';
export const elSetup = (key: string) =>
  new URLSearchParams(globalThis.location?.search).get('setup') ===
  key + '-elsass';
export function elCatalogue(
  base: Record<string, Definition>,
  key: 'g3' | 'g81',
): Record<string, Definition> {
  return Object.fromEntries(
    Object.entries(base).map(([k, v]) => [
      k.replace('-model:', '-elsass-model:'),
      {
        ...v,
        label: 'E.L. · ' + v.label.replace('3 T 10,5', '2 T 10,5'),
        vehicle: () => elGoodsPreview(key),
      },
    ]),
  );
}
export function elViews(assets: LabAsset[], key: string) {
  return elSetup(key)
    ? assets.map((a) => ({
        ...a,
        kind: a.kind.replace(key + '-model:', key + '-elsass-model:'),
      }))
    : assets;
}
export function describeEl(title: string) {
  document.querySelector('.toolbar > span')!.textContent = 'E.L. · ' + title;
  document.querySelector('footer')!.textContent =
    'A01/B01 · beide Fahrtrichtungen · A02/B02 · Seitenansichten · E01 · Lok · T01 · Tender · F01/R01 · Front und Heck';
}
