import type { Vehicle } from '../shared/types';
import { flatWagonVariant } from './flat-wagon-vehicle';
import { isKr } from './short-wagon';
import type { VehicleKind } from './vehicle-kinds';

function enclosed(kind: VehicleKind, v: Vehicle) {
  switch (kind) {
    case 'g10':
    case 'gml':
    case 'iic13':
    case 'nm':
    case 'bierwagen':
    case 'fischwagen':
      return true;
    case 'flat-wagon':
      return /^(mffeg|mffen|bay258|elgm|sax(316|322|349))/.test(
        flatWagonVariant(v) ?? '',
      );
    case 'shortWagon':
      return isKr(v);
    default:
      return false;
  }
}

export function visibleFreight(kind: VehicleKind, v: Vehicle, opening: number) {
  if (v.load <= 0 || opening > 0 || !enclosed(kind, v)) return v;
  return { ...v, load: 0 };
}
