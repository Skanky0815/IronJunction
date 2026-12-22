import { locomotiveVehicle } from '../simulation/locomotive-vehicle';
import { locomotiveClass } from '../simulation/locomotive-classes';
import { applyCommand } from '../simulation/engine';
import { curvedSiding, levelState, parked } from './kit';

import { wagonClasses } from '../simulation/wagon-classes';
import { wagonVehicle } from '../simulation/wagon-vehicles';
export function bayPlatformWagon(
  key: 'bay349' | 'bay351' | 'bay356' | 'bay358',
  mode: string,
  index: number,
) {
  const base = wagonClasses.find((c) => c.key === key)!;
  const v = wagonVehicle(base, {
    id: key + '-' + index,
    number: {
      bay349: 'Re 76 ' + String(index + 1).padStart(3, '0'),
      bay351: 'Au 76 ' + (413 + index),
      bay356: '77 ' + (526 + index),
      bay358: 'Au 78 ' + (401 + index),
    }[key],
    owner: 'K.Bay.Sts.B.',
    administration: 'bayern',
  });
  const cargo =
    mode === 'boards' ? 'Schnittholz' : mode === 'logs' ? 'Rundholz' : 'Leer';
  const load = base.goods?.find((g) => g.commodity === cargo)?.amount ?? 0;
  return { ...v, cargo, load };
}

export function platformShunt(key: 'bay349' | 'bay358', end: 1 | -1) {
  const cars = ['empty', 'logs', 'boards'].map((mode, i) =>
    bayPlatformWagon(key, mode, i),
  );
  cars[0].facing = end;
  cars[1].facing = -1;
  const spec = locomotiveClass('Bayerische D XI')!;
  cars.push(locomotiveVehicle(spec, 'dxi-1', 'D XI 2714'));
  const group = parked(
    key + '-gruppe',
    cars.map((c) => c.id),
    'bogen',
    124,
    key === 'bay349' ? 'R Bay 90' : 'Bayerische Plattformwagen',
  );
  group.movementMode = 'shunt';
  group.shunterEnd = 1;
  group.shunterSide = end;
  const state = levelState(curvedSiding(90, Math.PI / 4), cars, [group]);
  applyCommand(state, {
    type: 'driveTo',
    consistId: group.id,
    edgeId: 'bogen',
    distance: 243,
  });
  state.paused = true;
  return state;
}
