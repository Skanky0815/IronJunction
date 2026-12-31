import { saxA8Styles } from '../shared/saxon-a8';
import { wagonClasses } from '../simulation/wagon-classes';
import { wagonVehicle } from '../simulation/wagon-vehicles';

export const saxA8Numbers = saxA8Styles.map((s) => s.number);
export function saxA8Wagon(number: string) {
  const style = saxA8Styles.find((s) => s.number === number)!;
  return wagonVehicle(
    wagonClasses.find((c) => c.key === style.key)!,
    {
      id: 'saxv-' + number,
      number: 'Vemgz ' + number,
      administration: 'sachsen',
      owner: 'K.Sächs.Sts.E.B.',
    },
  );
}
