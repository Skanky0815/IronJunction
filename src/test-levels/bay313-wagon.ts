import { wagonClasses, cargoSpec } from '../simulation/wagon-classes';
import { wagonVehicle } from '../simulation/wagon-vehicles';
export function bay313Wagon(cab: boolean, mode = 'empty', index = 0) {
  const key = cab ? 'bay313cab' : 'bay313';
  const c = wagonClasses.find((w) => w.key === key)!;
  const wagon = wagonVehicle(c, {
    id: key + '-' + index,
    number: 'Re 54 ' + ((cab ? 578 : 498) + index),
    owner: 'K.Bay.Sts.B.',
    administration: 'bayern',
  });
  if (mode === 'coal') {
    wagon.cargo = 'Kohle';
    wagon.load = cargoSpec(c.model, 'Kohle')!.amount;
  }
  return wagon;
}
