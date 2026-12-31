import type { GameState } from '../shared/types';
import { requestedTestLevel } from './requested';

export function dairyPreview() {
  const level = requestedTestLevel();
  if (level !== 'molkerei' && level !== 'kaese') return;
  const goods =
    level === 'molkerei'
      ? (['Rohmilch', 'Trinkmilch'] as const)
      : (['Käse', 'Rohmilch'] as const);
  return (s: GameState): GameState => {
    const vehicles = { ...s.vehicles };
    const orders = s.orders.map((o) => {
      const i =
        o.vehicleId === 'rampe-nm-1'
          ? 0
          : o.vehicleId === 'rampe-nm-2'
            ? 1
            : null;
      if (i === null || o.phase !== 'working') return o;
      const commodity = goods[i];
      vehicles[o.vehicleId] = { ...vehicles[o.vehicleId], cargo: commodity };
      return { ...o, commodity };
    });
    return { ...s, vehicles, orders };
  };
}
