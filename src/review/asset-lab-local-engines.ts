import { DII } from '../shared/dii-geometry';
import { hatchStates } from './asset-lab-hatch-states';
import type { PreviewSpec } from './asset-lab-preview-model';
import { ITV } from '../shared/itv-geometry';
import { locomotiveVehicle } from '../simulation/locomotive-vehicle';
import { locomotiveClass } from '../simulation/locomotive-classes';
import { localViews } from './asset-lab-glaskasten';
import type { Definition } from './asset-lab-catalogue';
export function r33Catalogue(
  r33Number: () => string,
  dii = false,
): Record<string, Definition> {
  const type = dii ? 'dii' : 'r33',
    short = dii ? 'D II' : 'R 3/3',
    serial = () => (dii ? DII.serial : r33Number());
  return Object.fromEntries(
    Object.entries(localViews()).map(([variant, label]) => [
      type + ':' + variant,
      {
        label: short + ' · ' + label,
        prefix: type.toUpperCase() + '-',
        category: 'vehicle',
        object: { type, variant },
        vehicle: () =>
          locomotiveVehicle(
            locomotiveClass('Bayerische ' + short)!,
            type + '-' + serial(),
            short + ' · ' + serial(),
          ),
      },
    ]),
  );
}

export function itvCatalogue(
  itvNumber: () => string,
): Record<string, Definition> {
  return Object.fromEntries(
    Object.entries(localViews()).map(([variant, label]) => [
      'itv:' + variant,
      {
        label: 'Sächsische I TV · ' + label,
        prefix: 'ITV-',
        category: 'vehicle',
        object: { type: 'itv', variant },
        vehicle: () =>
          locomotiveVehicle(
            locomotiveClass(ITV.model)!,
            'itv-' + itvNumber(),
            'I TV · ' + itvNumber(),
          ),
      },
    ]),
  );
}
export function describeR33(serial: string, standard: string) {
  document.querySelector('.toolbar > span')!.textContent =
    serial === standard
      ? 'Bayerische R 3/3 · 4701 · Krauss 1921 · 9,974 m'
      : 'Bayerische R 3/3 · ' + serial + ' · Nummernvorschau · 9,974 m';
  document.querySelector('footer')!.textContent =
    'R 3/3 · ' + serial + ' · Beide Seiten, Führerstand und Fahrwerk';
  return;
}
export function describeItv(serial: string) {
  document.querySelector('.toolbar > span')!.textContent =
    'Sächsische I TV · ' + serial + ' · Hartmann 1910 · 11,62 m';
  document.querySelector('footer')!.textContent =
    serial + ' · Entwurf · Zwei Meyer-Triebwerke · Drehzapfenlage geschätzt';
}
export function shunterComparison() {
  return [
    { id: 'DII', kind: 'dii:side', x: 0, y: -0.54, angle: Math.PI },
    { id: 'R33', kind: 'r33:side', x: 0, y: 4.54, angle: Math.PI },
  ];
}
export function describeDii(compare: boolean) {
  if (compare) {
    document.querySelector('.toolbar > span')!.textContent =
      'Oben D II · 2419 · 1898 · 9,408 m';
    document.querySelector('footer')!.textContent =
      'Unten R 3/3 · 4701 · 1921 · 9,974 m';
    return;
  }
  document.querySelector('.toolbar > span')!.textContent =
    'Bayerische D II · 2419 · Krauss 1898 · 9,408 m';
  document.querySelector('footer')!.textContent =
    'D II · Nr. 2419 · Gelenklagen und Achsstände geschätzt';
}

export function lidStates(
  variant: string,
  dxi: boolean,
): PreviewSpec['states'] {
  if (variant === 'chassis') return [];
  const states: PreviewSpec['states'] = [...hatchStates()];
  if (dxi)
    states.push(
      { value: 'entryOpen', label: 'Führerhaustüren öffnen' },
      { value: 'entryClosed', label: 'Führerhaustüren schließen' },
    );
  if (variant === 'cab') return states;
  return [
    ...states,
    { value: 'hatchOpen', label: 'Sanddeckel öffnen' },
    { value: 'hatchClosed', label: 'Sanddeckel schließen' },
  ];
}
