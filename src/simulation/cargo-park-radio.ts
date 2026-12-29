import type { CargoStep } from '../shared/shunting-types';
import type { Consist, GameState } from '../shared/types';
import { siteAt } from './industries';
import { driverCall, radio, voiced } from './radio';

export function reportParked(
  s: GameState,
  c: Consist,
  wagonIds: string[],
  step: CargoStep,
) {
  const count = String(wagonIds.length),
    site = siteAt(step.site, s),
    action = step.kind === 'load' ? 'Beladen' : 'Entladen';
  radio(
    s,
    voiced(driverCall(s, c), 'wagons-parked', { count, site, action }),
    `${wagonIds.length} Wagen ${site} zum ${action} abgestellt. Die Arbeit beginnt nach fünf Minuten.`,
    'success',
  );
}
