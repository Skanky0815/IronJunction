import type { Consist, GameState } from '../shared/types';
import {
  availableCoal,
  coalDeliveredAt,
  HUNT_KG,
  HUNT_SECONDS,
} from '../simulation/coal-service';
import { supplyCapacity } from '../simulation/locomotive-classes';
import { connectedCoalCrane } from '../simulation/coal-sites';
import { shape } from './save-shape';

export function validateCoalService(s: GameState, c: Consist) {
  const service = c.service!;
  if (service.kind !== 'coal') {
    if (service.coal !== undefined)
      throw Error('Kohlemenge an fremdem Lokdienst.');
    return;
  }
  const coal = service.coal;
  if (!coal || !shape(coal, { amount: 0, delivered: 0, duration: 0 }))
    throw Error('Kohledienst ohne Mengenplanung.');
  const v = s.vehicles[c.vehicleIds[0]];
  const site = connectedCoalCrane(s, v.id);
  const expected = coalDeliveredAt(coal, coal.duration - service.remaining);
  if (
    coal.amount <= 0 ||
    coal.amount > supplyCapacity(v).fuel ||
    coal.duration !== Math.ceil(coal.amount / HUNT_KG) * HUNT_SECONDS ||
    coal.delivered < 0 ||
    coal.delivered > coal.amount + 1e-6 ||
    coal.delivered > v.fuel + 1e-6 ||
    Math.abs(coal.delivered - expected) > 1e-5 ||
    !site ||
    coal.amount - coal.delivered > availableCoal(s, site, c.id) + 1e-5
  )
    throw Error('Ungültiger Kohledienst oder Bansenvorrat.');
}
