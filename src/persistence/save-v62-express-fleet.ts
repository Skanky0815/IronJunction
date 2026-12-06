import type { GameState, Vehicle } from '../shared/types';
import { wagonClasses } from '../simulation/wagon-classes';
import { wagonVehicle } from '../simulation/wagon-vehicles';
export function savedExpressBaggage(
  s: GameState,
  current: Record<string, Vehicle>,
) {
  const id = 'schnellzugwagen-1';
  const c = wagonClasses.find((c) => c.key === 'pw3')!;
  if (s.vehicles?.[id]?.model !== c.model) return current;
  const old = wagonVehicle(c, {
    id,
    number: 'K.P.E.V. Pw3 41201',
    owner: 'Schnellzugdienst',
  });
  return { ...current, [id]: old };
}
