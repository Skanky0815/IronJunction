import { railwayIds, railways } from '../shared/railways';
import type { Definition } from './asset-lab-catalogue';
import type { LabAsset } from './asset-lab-state';

export const shortSetup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'a6-a7';
const columns = ['omku:plain', 'omku:cab', 'kr:plain', 'kr:cab'];
const views = {
  model: 'Leer',
  side: 'Seitenporträt',
  loaded: 'Beladen',
  open: 'Geöffnet',
  opposite: 'Gegenseite',
};

export function addShortVariants(result: Record<string, Definition>) {
  for (const column of columns) {
    const key = 'wagon:' + column,
      base = result[key];
    const variants = column.startsWith('omku')
      ? { ...views, gravel: 'Schotter' }
      : views;
    for (const administration of railwayIds)
      for (const [variant, title] of Object.entries(variants)) {
        result[key + ':' + administration + ':' + variant] = {
          ...base,
          label: base.label + ' · ' + railways[administration] + ' · ' + title,
          object: { type: 'shortWagon', variant },
          vehicle: () => {
            const v = base.vehicle!();
            return {
              ...v,
              administration,
              load: variant === 'loaded' || variant === 'gravel' ? 15 : 0,
              cargo: variant === 'gravel' ? 'Schotter' : v.cargo,
            };
          },
        };
      }
  }
}

export function shortDefaults(): LabAsset[] {
  return [
    ...columns.flatMap((column, i) =>
      Object.keys(views).map((view, j) => ({
        id: (i < 2 ? 'A6' : 'A7') + (i % 2 ? 'B' : 'A') + (j + 1),
        kind: 'wagon:' + column + ':' + railwayIds[j] + ':' + view,
        x: (i - 1.5) * 9.4,
        y: -20 + j * 7.6,
        angle:
          view === 'side' ? 0 : view === 'opposite' ? Math.PI + 0.21 : 0.19,
      })),
    ),
    { id: 'REF', kind: 'interlocking', x: 0, y: 20.8, angle: 0 },
  ];
}

export function describeShort() {
  document.querySelector('.toolbar > span')!.textContent =
    'Omk[u] · A6 und Kr · A7';
  document.querySelector('footer')!.textContent =
    'Links A6, rechts A7 · je 6,60 m ohne und 7,30 m mit Handbremse · Preußen leer, Bayern im Profil, Sachsen beladen, Württemberg geöffnet, Baden von der Gegenseite · REF Stellwerk';
}
