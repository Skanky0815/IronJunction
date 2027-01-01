import type { Definition } from './asset-lab-catalogue';
import type { LabAsset } from './asset-lab-state';
import { elGoodsPreview, g81Mecklenburg, g3Mecklenburg } from './g10l-vehicle';
export const mecklenburgSetup = (key = 'g81') =>
  new URLSearchParams(globalThis.location?.search).get('setup') ===
  key + '-mecklenburg';
export const elSetup = (key: string) =>
  new URLSearchParams(globalThis.location?.search).get('setup') ===
  key + '-elsass';
export function elCatalogue(
  base: Record<string, Definition>,
  key: 'g3' | 'g81',
  region: 'elsass' | 'mecklenburg' = 'elsass',
): Record<string, Definition> {
  return Object.fromEntries(
    Object.entries(base).map(([k, v]) => [
      k.replace('-model:', '-' + region + '-model:'),
      {
        ...v,
        label:
          (region === 'mecklenburg' ? 'M.F.F.E. · ' : 'E.L. · ') +
          (region === 'elsass'
            ? v.label.replace('3 T 10,5', '2 T 10,5')
            : v.label),
        vehicle:
          region === 'mecklenburg'
            ? key === 'g3'
              ? g3Mecklenburg
              : g81Mecklenburg
            : () => elGoodsPreview(key),
      },
    ]),
  );
}
export function elViews(assets: LabAsset[], key: string) {
  const region = mecklenburgSetup(key) ? 'mecklenburg' : 'elsass';
  return region === 'mecklenburg' || elSetup(key)
    ? assets.map((a) => ({
        ...a,
        kind: a.kind.replace(key + '-model:', key + '-' + region + '-model:'),
      }))
    : assets;
}
export function describeEl(title: string, mark = 'E.L.') {
  document.querySelector('.toolbar > span')!.textContent = mark + ' · ' + title;
  document.querySelector('footer')!.textContent =
    'A01/B01 · beide Fahrtrichtungen · A02/B02 · Seitenansichten · E01 · Lok · T01 · Tender · F01/R01 · Front und Heck';
}
