import type {
  Consist,
  GameState,
  ThroughTraffic,
  TransportOrder,
  Vehicle,
} from '../shared/types';
import { neighbourWait } from './industries';
import { emit } from './engine-events';
import { nextEconomyId, storeState } from './economy-state';
import { loadNeighbourOrder } from './economy-wagons';
import { dayOf } from './service-day';
import { clock } from './special-trains';
import { variantHash } from './vehicle-variants';
import { wagonClasses } from './wagon-classes';
import { wagonVehicle } from './wagon-vehicles';

export const EXPRESS_GOODS_WAGON = 'expressgut-1';
const SHARE = 0.4;
const PARCELS = 2;

export const expressGoodsDay = (seed: number, day: number) =>
  variantHash(`expressgut-${day}`, seed, 'expressgut') < SHARE;

export function expressGoodsWagon(): Vehicle {
  const c = wagonClasses.find((w) => w.key === 'iic13')!;
  const v = wagonVehicle(c, {
    id: EXPRESS_GOODS_WAGON,
    number: 'G · 11190',
    owner: 'Expressgut',
  });
  return { ...v, kind: 'wagon' };
}

export function announceExpressGoods(s: GameState) {
  const day = dayOf(s.time);
  if (s.expressGoods || !s.express?.enabled) return;
  if (!expressGoodsDay(s.seed, day)) return;
  s.expressGoods = {
    vehicleId: EXPRESS_GOODS_WAGON,
    day,
    phase: 'announced',
    detachedVisit: 0,
    missed: false,
  };
  emit(
    s,
    `Disposition: Der D um ${clock(s.express.nextDue)} Uhr bringt am Zugschluss einen Expressgutwagen für den Güterschuppen. Abends fährt derselbe Wagen mit dem D zurück.`,
  );
}

function parcelTransport(s: GameState): TransportOrder {
  const demandId = nextEconomyId(s, 'B');
  s.economy.demands.push({
    id: demandId,
    industryId: 'goodsShed',
    commodity: 'Expressgut',
    kind: 'receive',
    amount: PARCELS,
    createdAt: s.time,
    status: 'open',
    closedAt: null,
  });
  return {
    id: nextEconomyId(s, 'T'),
    demandId,
    from: 'lindenau',
    to: 'goodsShed',
    commodity: 'Expressgut',
    amount: PARCELS,
    assigned: 0,
    loaded: 0,
    delivered: 0,
    createdAt: s.time,
    cancelled: false,
    status: 'inTransit',
    closedAt: null,
  };
}

export function bringExpressGoods(s: GameState, t: ThroughTraffic) {
  const g = s.expressGoods;
  if (g?.phase !== 'announced' || t.direction !== 'westbound') return [];
  if ((storeState(s, 'lindenau', 'Expressgut')?.amount ?? 0) < PARCELS)
    return [];
  if (neighbourWait('lindenau', s.time)) return [];
  const v = expressGoodsWagon();
  s.vehicles[v.id] = v;
  const transport = parcelTransport(s);
  s.economy.transports.push(transport);
  loadNeighbourOrder(s, v, transport, PARCELS);
  g.phase = 'aboard';
  return [v.id];
}

export function keepExpressGoods(s: GameState, c: Consist) {
  const g = s.expressGoods;
  return g && ['aboard', 'returning'].includes(g.phase)
    ? c.vehicleIds.filter((id) => id === g.vehicleId)
    : [];
}

export const expressGoodsAtTail = (s: GameState, c: Consist) =>
  s.expressGoods?.phase === 'aboard' &&
  c.vehicleIds.at(-1) === s.expressGoods.vehicleId;
