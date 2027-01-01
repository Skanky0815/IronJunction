import { a2Identity, a2Regions, type A2Region } from '../shared/a2';
import { railwayCodes } from '../shared/railways';
import type { Definition } from './asset-lab-catalogue';
import type { LabAsset } from './asset-lab-state';
import type { Vehicle } from '../shared/types';

export const a2Setup = () =>
  new URLSearchParams(globalThis.location?.search).get('setup') === 'a2';

const views = [
  ['plain', 'leer'],
  ['plainOpen', 'Stückgut'],
  ['plainGrain', 'Getreidesäcke'],
] as const;

export function a2Catalogue(
  base: (region: A2Region) => Vehicle,
): Record<string, Definition> {
  return Object.fromEntries(
    a2Regions.flatMap((region) =>
      views.map(([variant, load]) => {
        const identity = a2Identity(region);
        return [
          a2Kind(region, variant),
          {
            label: `${railwayCodes[region]} · ${identity.number} · A2 · ${load}`,
            category: 'vehicle',
            prefix: region === 'mecklenburg' ? 'M' : 'O',
            object: { type: 'g10', variant },
            vehicle: () => base(region),
          } satisfies Definition,
        ];
      }),
    ),
  );
}

function a2Kind(region: string, variant: string) {
  return `g10-model:${region}:${variant}`;
}

export function a2Defaults(): LabAsset[] {
  return [
    ...a2Regions.flatMap((region, col) =>
      views.map(([variant], row) => ({
        id: (col ? 'O' : 'M') + (row + 1),
        kind: a2Kind(region, variant),
        x: col ? 6.5 : -6.5,
        y: row * 7 - 10,
        angle: [0, Math.PI, Math.PI / 10][row],
      })),
    ),
    { id: 'S01', kind: 'interlocking', x: 0, y: 12, angle: 0 },
  ];
}

export function describeA2() {
  document.querySelector('.toolbar > span')!.textContent =
    'A2 · ohne Bremserhaus · 9,30 m · Achsstand 4,50 m';
  document.querySelector('footer')!.textContent =
    'M · M.F.F.E. 8 216 · O · G.O.E. 12 514 · 1 leer · 2 Stückgut · 3 Getreidesäcke';
}
