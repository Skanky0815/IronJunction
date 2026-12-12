import { wagonClasses } from '../simulation/wagon-classes';
import { wagonVehicle } from '../simulation/wagon-vehicles';
import type { Definition } from './asset-lab-catalogue';
import type { LabAsset } from './asset-lab-state';

const VIEWS = {
  model: { name: 'Schrägansicht', angle: Math.PI / 10 },
  opposite: { name: 'Gegenseite', angle: Math.PI + Math.PI / 10 },
  side: { name: 'Seitenansicht', angle: 0 },
  hatches: { name: 'Ladeklappen offen · Seite +', angle: 0 },
  otherHatches: { name: 'Ladeklappen offen · Seite −', angle: Math.PI },
};

export const fischwagenSetup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'fischwagen';

export function fischwagenCatalogue(): Record<string, Definition> {
  return Object.fromEntries(
    Object.entries(VIEWS).map(([view, config]) => [
      'fischwagen:' + view,
      {
        label: 'Südbahn · Fischwagen · ' + config.name,
        prefix: 'FI',
        category: 'vehicle',
        object: { type: 'fischwagen', variant: view },
        vehicle: () =>
          wagonVehicle(
            wagonClasses.find((c) => c.key === 'fischwagen')!,
            {
              id: 'lab-fischwagen',
              number: 'Südbahn · Fischwagen',
              owner: 'Baukasten',
            },
          ),
      },
    ]),
  );
}

export function fischwagenDefaults(): LabAsset[] {
  return Object.entries(VIEWS)
    .map(([key, { angle }], i) => ({
      id: 'FI' + (i + 1),
      kind: 'fischwagen:' + key,
      x: i % 2 ? 9 : -9,
      y: -14 + Math.floor(i / 2) * 9,
      angle,
    }))
    .concat([{ id: 'REF', kind: 'interlocking', x: 9, y: 4, angle: 0 }]);
}

export function describeFischwagen() {
  document.querySelector('.toolbar > span')!.textContent =
    'Fischwagen · Österreichische Südbahn · Gastbauart';
  document.querySelector('footer')!.textContent =
    'FI1–FI3: Schrägansichten und Seite. FI4–FI5: geöffnete Ladeklappen beider Seiten. LüP 11,50 m, Endachsstand 6,50 m nach Röll (1914, Abb. 81). Kein Kauf und keine Warenlogik.';
}
