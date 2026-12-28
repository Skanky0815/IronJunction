import { ITV } from '../shared/itv-geometry';
import { locomotiveVehicle } from '../simulation/locomotive-vehicle';
import { locomotiveClass } from '../simulation/locomotive-classes';
import { localViews } from './asset-lab-glaskasten';
import type { Definition } from './asset-lab-catalogue';
export function r33Catalogue(
  r33Number: () => string,
): Record<string, Definition> {
  return Object.fromEntries(
    Object.entries(localViews()).map(([variant, label]) => [
      'r33:' + variant,
      {
        label: 'R 3/3 · ' + label,
        prefix: 'R33-',
        category: 'vehicle',
        object: { type: 'r33', variant },
        vehicle: () =>
          locomotiveVehicle(
            locomotiveClass('Bayerische R 3/3')!,
            'r33-' + r33Number(),
            'R 3/3 · ' + r33Number(),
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
