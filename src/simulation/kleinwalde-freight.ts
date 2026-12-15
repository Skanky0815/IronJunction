import type { Commodity, GameState, TransportOrder } from '../shared/types';
import { KLEINWALDE_INDUSTRIES } from './industries';
import { tickProduction } from './economy-production';
import { initialEconomy, nextEconomyId } from './economy-state';
import { assignWagons } from './economy-assign';
import { closeDemands } from './economy-demand';
import { updateTransports } from './economy-transport';
import { createWagonOrder, syncCargoVehicle } from './economy-wagons';

function demand(
  s: GameState,
  commodity: Commodity,
  amount: number,
  incoming = false,
) {
  const site: 'kwLogs' | 'kwCoal' | 'kwRamp' =
    commodity === 'Rundholz'
      ? 'kwLogs'
      : commodity === 'Kohle'
        ? 'kwCoal'
        : 'kwRamp';
  const demandId = nextEconomyId(s, 'B');
  s.economy.demands.push({
    id: demandId,
    industryId: site,
    commodity,
    kind: incoming ? 'receive' : 'dispatch',
    amount,
    createdAt: s.time,
    status: 'open',
    closedAt: null,
  });
  return { demandId, site } as const;
}

function shipment(
  s: GameState,
  commodity: Commodity,
  amount: number,
  incoming = false,
) {
  const { site, demandId } = demand(s, commodity, amount, incoming);
  const t: TransportOrder = {
    id: nextEconomyId(s, 'T'),
    demandId,
    commodity,
    from: incoming ? 'lindenau' : site,
    to: incoming ? site : 'lindenau',
    amount,
    assigned: 0,
    loaded: incoming ? amount : 0,
    delivered: 0,
    createdAt: s.time,
    cancelled: false,
    status: 'open',
    closedAt: null,
  };
  s.economy.transports.push(t);
  return t;
}

function arrival(s: GameState, id: string, commodity: Commodity) {
  const v = s.vehicles[id];
  const t = shipment(s, commodity, v.load, true);
  syncCargoVehicle(v, createWagonOrder(s, v, t, v.load));
}

export function seedKleinwalde(s: GameState) {
  s.economy = initialEconomy(s.time, KLEINWALDE_INDUSTRIES);
  tickProduction(s, 0);
  arrival(s, 'wagen-04', 'Stückgut');
  arrival(s, 'wagen-03', 'Kohle');
  shipment(s, 'Getreidesäcke', 8);
  shipment(s, 'Kartoffeln', 8);
  shipment(s, 'Rundholz', 12);
  tickKleinwaldeFreight(s);
}

export function tickKleinwaldeFreight(s: GameState) {
  if (s.time < s.economy.planAt) return;
  assignWagons(s);
  updateTransports(s);
  closeDemands(s);
  s.economy.planAt = Math.floor(s.time) + 1;
}
