import { wagonClasses } from '../simulation/wagon-classes';
import { wagonVehicle } from '../simulation/wagon-vehicles';
import { saxA10Styles } from '../shared/saxon-a10';

export const saxA10Numbers = saxA10Styles.map((s) => s.number);
export function saxA10Wagon(number: string, load = 0) {
  const style = saxA10Styles.find((s) => s.number === number)!;
  const v = wagonVehicle(
    wagonClasses.find((c) => c.key === style.key)!,
    {
      id: 'saxa10-' + number,
      number: 'Ommk(u) ' + number,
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
