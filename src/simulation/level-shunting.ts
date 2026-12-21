import { exchangeRun } from './exchange-plan';
import type { Network, GameState, CargoOrder } from '../shared/types';
import { duty } from './level-services';
import { ownVehicle } from './prices';

import { networkLevel } from '../levels/catalog';
export function localTracks(n: Network) {
  return networkLevel(n)?.shunting ?? { extra: [], pullOut: [] };
}
export function exchangeYard(s: GameState) {
  return exchangeRun(s) ? duty(s, 'exchange')?.yard : undefined;
}
export function formationTracks(s: GameState) {
  const yard = exchangeYard(s);
  const ids = yard
    ? [yard.pickup]
    : (s.network.stations?.flatMap((st) => st.freightTrackIds) ?? []);
  return ids.filter((id) => s.network.edges[id]);
}
export function exchangeWagon(s: GameState, o: CargoOrder) {
  const yard = exchangeYard(s);
  return (
    !!yard && yard.wagons.includes(o.vehicleId) && o.to === yard.destination
  );
}
export function dispatchable(
  s: GameState,
  o: CargoOrder,
  goal: 'deliver' | 'form',
) {
  if (goal === 'form' && exchangeYard(s)) return exchangeWagon(s, o);
  return ownVehicle(s.vehicles[o.vehicleId]) || exchangeWagon(s, o);
}

export function wagonBinding(s: GameState, id: string) {
  if (s.expressGoods?.vehicleId === id)
    return 'Expressgutwagen für die Rückfahrt am Zugschluss reserviert.';
  const yard = exchangeYard(s);
  if (yard?.wagons.includes(id))
    return `Wagen für den Dg auf ${yard.pickup.toUpperCase()} bereitstellen.`;
  return null;
}
