import type { GameState, PassengerTraffic } from '../shared/types';
import { baggage } from '../levels/stock';
import { counterId } from './passenger-crossings';
import { coachPlan, passengerStock } from './world-fleet';
import { variantHash } from './vehicle-variants';
import { dailySeed } from './service-day';

export const PASSENGER_BAGGAGE = baggage.id;
export const BAGGAGE_CARGO = 'Gepäck';
export function baggageWagon(s: GameState) {
  return passengerStock(s)[coachPlan(s).baggage.id];
}
export function exchangeBaggage(s: GameState, p: PassengerTraffic) {
  const c = s.consists.find((c) => c.id === p.consistId);
  const base = coachPlan(s).baggage.id;
  const baseId =
    p.consistId === s.counterPassenger?.consistId ? counterId(base) : base;
  const id = s.linked?.plans?.[p.consistId]
    ? (c?.vehicleIds.find((id) => s.vehicles[id].cargo === BAGGAGE_CARGO) ??
      baseId)
    : baseId;
  const wagon = s.vehicles[id];
  if (!c?.vehicleIds.includes(id) || wagon?.cargo !== BAGGAGE_CARGO)
    throw Error('Gepäckwagen fehlt im Personenzug.');
  const h = variantHash(
    `baggage-${p.visit}-${p.direction}`,
    dailySeed(s.seed, s.time),
    'baggage',
  );
  const unloaded = Math.min(wagon.load, 1 + Math.round(h * 2));
  const loaded = Math.min(
    wagon.capacity - (wagon.load - unloaded),
    1 + Math.round((1 - h) * 2),
  );
  wagon.load = wagon.load - unloaded + loaded;
  return `Gepäck: ${unloaded} t ausgeladen, ${loaded} t eingeladen.`;
}
