import { FLAT_WAGON_VARIANTS } from '../shared/flat-wagon-variants';
import { wagonClass } from '../simulation/wagon-classes';
import { wagonVehicle } from '../simulation/wagon-vehicles';

const cargoNames: Record<string, string> = {
  boards: 'Schnittholz',
  logs: 'Rundholz',
};

export function saxonWagon(id: string, mode = 'empty', grey = false) {
  return timberWagon(
    id,
    mode,
    grey ? 'sax15-grey' : 'sax15',
    grey ? 'Sml 43102' : 'Sml 43101',
  );
}
function timberWagon(
  id: string,
  mode: string,
  style: keyof typeof FLAT_WAGON_VARIANTS,
  number: string,
) {
  const { model } = FLAT_WAGON_VARIANTS[style];
  const c = wagonClass(model)!;
  const wagon = wagonVehicle(c, {
    id,
    number,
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

export function rmWagon(early: boolean, mode = 'empty') {
  const style = early ? 'sax15-rm12' : 'sax15-rm18';
  return timberWagon(style, mode, style, early ? 'Rm 47072' : 'Rm 56298');
}
