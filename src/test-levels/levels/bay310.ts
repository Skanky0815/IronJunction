import {
  bay310Styles,
  bay310LoadKeys,
  bay310Loads,
} from '../../shared/flat-wagon-variants';
import { wagonClasses } from '../../simulation/wagon-classes';
import { wagonVehicle } from '../../simulation/wagon-vehicles';
import { curvedSiding, levelState, parked, type TestLevel } from '../kit';

export function bay310Wagon(high: boolean, mode = 'empty') {
  const style = bay310Styles[high ? 1 : 0];
  const c = wagonClasses.find((w) => w.key === style.key)!;
  const wagon = wagonVehicle(c, {
    id: style.variant,
    number: style.number,
    owner: 'K.Bay.Sts.B.',
    administration: 'bayern',
  });
  const key = bay310LoadKeys.find((k) => k === mode);
  const goods = key && c.goods?.find((g) => g.commodity === bay310Loads[key]);
  if (goods) {
    wagon.cargo = goods.commodity;
    wagon.load = goods.amount;
  }
  return wagon;
}

export const level: TestLevel = {
  id: 'bay310',
  title: { name: 'Testebene', kind: 'Bayern · Blatt 310 I und II' },
  build: () => {
    const cars = [
      bay310Wagon(false, 'gravel'),
      bay310Wagon(true, 'coal'),
      { ...bay310Wagon(true, 'timber'), id: 'bay310-wood', number: '52 082' },
    ];
    cars[0].facing = 1;
    cars[1].facing = -1;
    const group = parked(
      'bay310-gruppe',
      cars.map((c) => c.id),
      'bogen',
      124,
      'Bayerische offene Güterwagen',
    );
    const state = levelState(curvedSiding(90, Math.PI / 4), cars, [group]);
    state.paused = true;
    return state;
  },
};
