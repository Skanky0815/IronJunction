import { wagonClasses } from '../simulation/wagon-classes';
import { wagonVehicle } from '../simulation/wagon-vehicles';
export function earlyGmWagon(older: boolean, mode = 'empty') {
  return coveredWagon(
    older ? 'sax316gm98' : 'sax316gm00',
    older ? 14483 : 18133,
    false,
    mode,
    0,
  );
}
export function saxGmWagon(cab: boolean, mode = 'empty') {
  return coveredWagon('sax316gm', cab ? 70207 : 18417, cab, mode, 0);
}
export function sax322Wagon(cab: boolean, mode = 'empty', index = 0) {
  return coveredWagon('sax322', 16201, cab, mode, index);
}
export function sax416Wagon(cab: boolean, mode = 'empty', index = 0) {
  return coalWagon('sax416', 33542, cab, mode, index);
}
export function sax447Wagon(seat: boolean, mode = 'empty', index = 0) {
  return coalWagon('sax447', 21521, seat, mode, index);
}
function coalWagon(
  sheet: string,
  base: number,
  cab: boolean,
  mode: string,
  index: number,
) {
  const number = String(base + index * 2 + Number(cab));
  const spec = wagonClasses.find(
    (w) => w.key === (cab ? sheet + 'cab' : sheet),
  )!;
  const v = wagonVehicle(spec, {
    id: sheet + '-' + number,
    number,
    owner: 'K.Sächs.Sts.E.B.',
  });
  if (mode === 'half' || mode === 'coal') {
    v.cargo = 'Kohle';
    v.load = spec.capacity * (mode === 'half' ? 0.5 : 1);
  }
  return v;
}
export function sax484Wagon(seat: boolean, mode = 'empty', index = 0) {
  const number = String(25481 + index * 2 + Number(seat));
  const spec = wagonClasses.find(
    (w) => w.key === (seat ? 'sax484cab' : 'sax484'),
  )!;
  const v = wagonVehicle(spec, {
    id: 'sax484-' + number,
    number,
    owner: 'K.Sächs.Sts.E.B.',
  });
  if (mode === 'coke' || mode === 'half' || mode === 'coal') {
    v.load = mode === 'half' ? 5 : 10;
    v.cargo = mode === 'coal' ? 'Kohle' : 'Koks';
  }
  return v;
}

export function sax349Wagon(seat: boolean, mode = 'empty', index = 0) {
  return coveredWagon('sax349', 13501, seat, mode, index);
}
export function sax316Wagon(cab: boolean, mode = 'empty', index = 0) {
  return coveredWagon('sax316', 31501, cab, mode, index);
}
export function coveredWagon(
  sheet: string,
  base: number,
  seat: boolean,
  mode: string,
  index: number,
) {
  const number = String(base + index * 2 + Number(seat));
  const spec = wagonClasses.find(
    (w) => w.key === (seat ? sheet + 'cab' : sheet),
  )!;
  const v = wagonVehicle(spec, {
    id: sheet + '-' + number,
    number,
    owner: sheet === 'elgm' ? 'E.L.' : 'K.Sächs.Sts.E.B.',
  });
  if (['crates', 'potatoes', 'grain'].includes(mode)) {
    v.load = spec.capacity;
    v.cargo =
      mode === 'grain'
        ? 'Getreidesäcke'
        : mode === 'potatoes'
          ? 'Kartoffeln'
          : 'Stückgut';
  }
  return v;
}
