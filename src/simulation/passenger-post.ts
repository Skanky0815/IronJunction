import type { GameState, PassengerTraffic, Vehicle } from '../shared/types';
import { wagonClasses } from './wagon-classes';
import { wagonVehicle } from './wagon-vehicles';
import { variantHash } from './vehicle-variants';

export const PASSENGER_POST = 'bahnpostwagen-1';
export const POST_CARGO = 'Post';
const POST_START_LOAD = 2;

export function postWagon(): Vehicle {
  const c = wagonClasses.find((c) => c.mark === 'Post')!;
  const v = wagonVehicle(c, {
    id: PASSENGER_POST,
    number: 'Deutsche Reichspost · Bahnpostwagen 1201',
    owner: 'Deutsche Reichspost',
  });
  return {
    ...v,
    cargo: POST_CARGO,
    load: POST_START_LOAD,
    capacity: c.capacity,
    destination: 'Westhafen',
  };
}

export function exchangeMail(s: GameState, p: PassengerTraffic) {
  const wagon = s.vehicles[PASSENGER_POST];
  const h = variantHash(`post-${p.visit}-${p.direction}`, s.seed, 'post');
  const unloaded = Math.min(wagon.load, 1 + Math.round(h * 2));
  const loaded = Math.min(
    wagon.capacity - (wagon.load - unloaded),
    1 + Math.round((1 - h) * 2),
  );
  wagon.load = wagon.load - unloaded + loaded;
  return `Bahnpost: ${unloaded} t ausgeladen, ${loaded} t eingeladen.`;
}
