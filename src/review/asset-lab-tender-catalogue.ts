import { XVIIIH } from '../shared/xviiih-geometry';
import { BAY55 } from '../shared/bay55-geometry';
import { G34H } from '../shared/g34h-geometry';
import { P35N } from '../shared/p35n-geometry';
import { locomotiveVehicle } from '../simulation/locomotive-vehicle';
import { locomotiveClass } from '../simulation/locomotive-classes';
import type { Definition } from './asset-lab-catalogue';
const models = { xviiih: XVIIIH, bay55: BAY55, g34h: G34H, p35n: P35N };
export function p35nCatalogue(
  type: keyof typeof models = 'p35n',
): Record<string, Definition> {
  const g = models[type];
  const c = locomotiveClass(g.model)!;
  return Object.fromEntries(
    Object.entries({
      model: 'Modell',
      side: 'Seitenansicht',
      chassis: 'Fahrwerk',
      front: 'Vorne',
      rear: 'Hinten',
    }).map(([variant, label]) => [
      type + ':' + variant,
      {
        label: c.model + ' · ' + label,
        prefix: type.toUpperCase() + '-',
        category: 'vehicle',
        object: { type, variant },
        vehicle: () => locomotiveVehicle(c, type + '-' + g.serial, c.number),
      },
    ]),
  );
}
