import { saxA6Styles } from '../shared/saxon-a6';
import { wagonClasses } from '../simulation/wagon-classes';
import { wagonVehicle } from '../simulation/wagon-vehicles';

export const saxA6Numbers = saxA6Styles.map((s) => s.number);
export function saxA6Wagon(number: string, load = 0) {
  const style = saxA6Styles.find((s) => s.number === number)!;
  const v = wagonVehicle(
    wagonClasses.find((c) => c.key === style.key)!,
    {
      id: 'saxa6-' + number,
      number: 'Omk(u) ' + number,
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
