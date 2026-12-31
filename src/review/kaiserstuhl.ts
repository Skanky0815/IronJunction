import { wagonClasses } from '../simulation/wagon-classes';
import { wagonVehicle } from '../simulation/wagon-vehicles';

export function kaiserstuhlWagon(cab: boolean, mode = 'empty', index = 0) {
  const number = String((cab ? 40501 : 40700) + index);
  const c = wagonClasses.find((w) => w.key === (cab ? 'segcab' : 'seg'))!;
  const v = wagonVehicle(c, {
    id: 'baden-' + number,
    number,
    owner: 'Südd. Eisenb.-Ges.',
    administration: 'baden',
  });
  if (mode === 'half' || mode === 'coal') {
    v.cargo = 'Kohle';
    v.load = mode === 'half' ? c.capacity / 2 : c.capacity;
  }
  return v;
}
