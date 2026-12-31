import { saxA7Styles } from '../shared/saxon-a7';
import { wagonClasses } from '../simulation/wagon-classes';
import { wagonVehicle } from '../simulation/wagon-vehicles';

export const saxA7Numbers = saxA7Styles.map((s) => s.number);
export function saxA7Wagon(number: string, load = 0) {
  const style = saxA7Styles.find((s) => s.number === number)!;
  const v = wagonVehicle(
    wagonClasses.find((c) => c.key === style.key)!,
    {
      id: 'saxa7-' + number,
      number: 'Km ' + number,
      administration: 'sachsen',
      owner: style.letteringYear === 1922 ? 'Sachsen' : 'K.Sächs.Sts.E.B.',
    },
  );
  if (load) {
    v.load = load;
    v.cargo = 'Gebrannter Kalk';
  }
  return v;
}
