import { saxA1Styles } from '../shared/saxon-a1';
import { wagonClasses } from '../simulation/wagon-classes';
import { wagonVehicle } from '../simulation/wagon-vehicles';

export function saxA1Wagon(cab: boolean, load = 0) {
  const { key, number } = saxA1Styles.find((s) => s.cab === cab)!;
  const v = wagonVehicle(
    wagonClasses.find((c) => c.key === key)!,
    {
      id: 'saxa1-' + number,
      number: 'Omk ' + number,
      administration: 'sachsen',
      owner: 'K.Sächs.Sts.E.B.',
    },
  );
  if (load) {
    v.load = load;
    v.cargo = 'Kohle';
  }
  return v;
}
