import { wagonClasses, cargoSpec } from '../simulation/wagon-classes';
import { wagonVehicle } from '../simulation/wagon-vehicles';
export function bay313Wagon(cab: boolean, mode = 'empty', index = 0) {
  return ostbahnWagon('bay313', cab, mode, index);
}
export function bay309Wagon(cab: boolean, mode = 'empty', index = 0) {
  return ostbahnWagon('bay309', cab, mode, index);
}
function bulkCommodity(mode: string) {
  return mode === 'gravel'
    ? 'Schotter'
    : mode === 'coal' || mode === 'covered'
      ? 'Kohle'
      : null;
}
function ostbahnWagon(
  sheet: 'bay309' | 'bay313',
  cab: boolean,
  mode: string,
  index: number,
) {
  const key = sheet + (cab ? 'cab' : '');
  const number =
    sheet === 'bay309'
      ? 'Re 52 ' + ((cab ? 315 : 175) + index)
      : 'Re 54 ' + ((cab ? 578 : 498) + index);
  const c = wagonClasses.find((w) => w.key === key)!;
  const wagon = wagonVehicle(c, {
    id: key + '-' + index,
    number,
    owner: 'K.Bay.Sts.B.',
    administration: 'bayern',
  });
  const commodity = bulkCommodity(mode);
  if (commodity) {
    const spec = cargoSpec(c.model, commodity);
    if (spec) {
      wagon.cargo = commodity;
      wagon.load = spec.amount;
    }
  }
  return wagon;
}
