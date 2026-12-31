import { summerCars, type SummerKey } from '../shared/saxon-summer';
import { wagonVehicle } from '../simulation/wagon-vehicles';
import { wagonClasses } from '../simulation/wagon-classes';

export function summerPreview(key: SummerKey) {
  const c = summerCars[key];
  return wagonVehicle(
    wagonClasses.find((w) => w.key === key)!,
    {
      id: key,
      number: [c.name, c.number].filter(Boolean).join(' '),
      owner: 'K.Sächs.Sts.E.B.',
      administration: 'sachsen',
    },
  );
}
