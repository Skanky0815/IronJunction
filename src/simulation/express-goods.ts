import { parcelService } from '../levels/network/express';
import { freightPlan, type ExpressPlan } from './level-freight';
import { lineFor } from './train-services';
import type {
  Consist,
  GameState,
  ThroughTraffic,
  TransportOrder,
  Vehicle,
} from '../shared/types';
import { industry, neighbourWait } from './industries';
import { emit } from './engine-events';
import { nextEconomyId, storeState } from './economy-state';
import { loadNeighbourOrder } from './economy-wagons';
import { dayOf } from './service-day';
import { clock } from './special-trains';
import { variantHash } from './vehicle-variants';
import { wagonClasses } from './wagon-classes';
import { wagonVehicle } from './wagon-vehicles';

export const EXPRESS_GOODS_WAGON = parcelService.wagon.id;
export function expressTrain(s: GameState) {
  const plan = freightPlan(s).express;
  return plan && s[plan.service];
}
export function expressLabel(s: GameState) {
  return lineFor(s, freightPlan(s).express!.service).category;
}
export function expressSite(s: GameState) {
  return industry(freightPlan(s).express!.destination, s).name;
}
export const expressGoodsDay = (
  seed: number,
  day: number,
  probability: number = parcelService.probability,
) => variantHash(`expressgut-${day}`, seed, 'expressgut') < probability;
export function expressGoodsWagon(plan: ExpressPlan = parcelService): Vehicle {
  const { model, ...wagon } = plan.wagon;
  const c = wagonClasses.find((w) => w.key === model)!;
  return { ...wagonVehicle(c, wagon), kind: 'wagon' };
}
export function announceExpressGoods(s: GameState) {
  const day = dayOf(s.time);
  const plan = freightPlan(s).express,
    t = expressTrain(s);
  if (!plan || s.expressGoods || !t?.enabled) return;
  if (!expressGoodsDay(s.seed, day, plan.probability)) return;
  s.expressGoods = {
    vehicleId: plan.wagon.id,
    day,
    phase: 'announced',
    detachedVisit: 0,
    missed: false,
  };
  emit(
    s,
    `Disposition: Der ${expressLabel(s)} um ${clock(t.nextDue)} Uhr bringt am Zugschluss einen Expressgutwagen für den ${expressSite(s)}. Derselbe Wagen soll mit dem nächsten ${expressLabel(s)} zurückfahren.`,
  );
}

function parcelTransport(s: GameState, plan: ExpressPlan): TransportOrder {
  const demandId = nextEconomyId(s, 'B');
  s.economy.demands.push({
    id: demandId,
    industryId: plan.destination,
    commodity: 'Expressgut',
    kind: 'receive',
    amount: plan.amount,
    createdAt: s.time,
    status: 'open',
    closedAt: null,
  });
  return {
    id: nextEconomyId(s, 'T'),
    demandId,
    from: plan.source,
    to: plan.destination,
    commodity: 'Expressgut',
    amount: plan.amount,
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
  const plan = freightPlan(s).express;
  if (
    !plan ||
    t !== expressTrain(s) ||
    g?.phase !== 'announced' ||
    t.direction !== plan.direction
  )
    return [];
  if (s.vehicles[g.vehicleId])
    throw Error('Expressgutwagen bereits vorhanden.');
  if ((storeState(s, plan.source, 'Expressgut')?.amount ?? 0) < plan.amount)
    return [];
  if (neighbourWait(plan.source, s.time, s)) return [];
  const v = expressGoodsWagon(plan);
  s.vehicles[v.id] = v;
  const transport = parcelTransport(s, plan);
  s.economy.transports.push(transport);
  loadNeighbourOrder(s, v, transport, plan.amount);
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
