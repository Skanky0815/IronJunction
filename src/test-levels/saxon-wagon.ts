import { FLAT_WAGON_VARIANTS } from '../shared/flat-wagon-variants';
import { wagonClass } from '../simulation/wagon-classes';
import { wagonVehicle } from '../simulation/wagon-vehicles';

const cargoNames: Record<string, string> = {
  boards: 'Schnittholz',
  logs: 'Rundholz',
};

export function saxonWagon(id: string, mode = 'empty', grey = false) {
  const { model } = FLAT_WAGON_VARIANTS[grey ? 'sax15-grey' : 'sax15'];
  const c = wagonClass(model)!;
  const wagon = wagonVehicle(c, {
    id,
    number: grey ? 'Sml 43102' : 'Sml 43101',
    owner: 'K.Sächs.Sts.E.B.',
    administration: 'sachsen',
  });
  const cargo = c.goods?.find((g) => g.commodity === cargoNames[mode]);
  if (cargo) {
    wagon.load = cargo.amount;
    wagon.cargo = cargo.commodity;
  }
  return wagon;
}
