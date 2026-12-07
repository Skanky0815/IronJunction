import type { GameState, PassengerTraffic, Vehicle } from '../shared/types';
import { wagonClasses } from './wagon-classes';
import { wagonVehicle } from './wagon-vehicles';
import { variantHash } from './vehicle-variants';
import { dailySeed } from './service-day';

export const PASSENGER_BAGGAGE = 'gepaeckwagen-1';
export const BAGGAGE_CARGO = 'Gepäck';
const BAGGAGE_START_LOAD = 2;

export function baggageWagon(): Vehicle {
  const c = wagonClasses.find((c) => c.key === 'pw3')!;
  const v = wagonVehicle(c, {
    id: PASSENGER_BAGGAGE,
    number: 'Pw3 · Essen 3786',
    owner: 'Personenverkehr',
  });
  return {
    ...v,
    facing: -1,
    cargo: BAGGAGE_CARGO,
    load: BAGGAGE_START_LOAD,
    capacity: c.capacity,
    destination: 'Westhafen',
  };
}

export function exchangeBaggage(s: GameState, p: PassengerTraffic) {
  const c = s.consists.find((c) => c.id === p.consistId)!;
  const wagon = s.vehicles[c.vehicleIds[1]];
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
