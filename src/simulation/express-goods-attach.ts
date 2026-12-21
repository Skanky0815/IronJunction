import { groupBlocked } from './wagon-handover';
import { expressTrain, expressLabel, expressSite } from './express-goods';
import { freightPlan } from './level-freight';
import type { Consist, GameState } from '../shared/types';
import { emit } from './engine-events';
import { powered } from './engine-guards';
import { pickupDue } from './express-goods-halt';
import { COUPLER_GAP, consistLength, locate } from './track';

function touchesTail(s: GameState, c: Consist, d: Consist) {
  const tail = locate(s.network, d.path, d.head - consistLength(s, d));
  const front = locate(s.network, c.path, c.head);
  return (
    tail.edgeId === front.edgeId &&
    Math.abs(Math.abs(tail.distance - front.distance) - COUPLER_GAP) < 0.5
  );
}

function tooSlow(s: GameState, d: Consist, id: string) {
  const own = s.vehicles[id].maxSpeed,
    train = Math.min(...d.vehicleIds.map((v) => s.vehicles[v].maxSpeed));
  return own < train
    ? `Der Wagen ist nur für ${own} km/h zugelassen, der ${expressLabel(s)} fährt ${train} km/h.`
    : null;
}

export function expressGoodsAttachReason(s: GameState, c: Consist) {
  const g = s.expressGoods,
    t = expressTrain(s);
  const d = t && s.consists.find((x) => x.id === t.consistId);
  if (!g || !t || !d) return 'Kein Expressgutwagen zum Beistellen.';
  if (c.vehicleIds[0] !== g.vehicleId)
    return 'Der Expressgutwagen muss vorn am Rangierverband stehen.';
  const order = s.orders.find((o) => o.vehicleId === g.vehicleId);
  if ((order && order.phase !== 'ready') || s.vehicles[g.vehicleId].load > 0)
    return `Den Wagen erst am ${expressSite(s)} entladen.`;
  if (!pickupDue(s, t) || t.phase !== 'boarding')
    return `Der ${expressLabel(s)} hält gerade nicht zur Abholung am Bahnsteig.`;
  if (
    !powered(s, c) ||
    groupBlocked(s, c) ||
    d.speed !== 0 ||
    d.target !== null
  )
    return 'Die Rangierlok muss mit dem Wagen stehen.';
  if (!touchesTail(s, c, d))
    return `Den Wagen Puffer an Puffer an den Zugschluss des ${expressLabel(s)} schieben.`;
  const length =
    consistLength(s, d) + COUPLER_GAP + s.vehicles[g.vehicleId].length;
  if (length > freightPlan(s).express!.maxLength)
    return `Der ${expressLabel(s)} würde mit dem Wagen zu lang.`;
  return tooSlow(s, d, g.vehicleId);
}

export function attachExpressGoods(s: GameState, consistId: string) {
  const c = s.consists.find((x) => x.id === consistId);
  if (!c) throw Error('Verband nicht gefunden.');
  const reason = expressGoodsAttachReason(s, c);
  if (reason) throw Error(reason);
  const g = s.expressGoods!,
    d = s.consists.find((x) => x.id === expressTrain(s)!.consistId)!;
  c.vehicleIds = c.vehicleIds.slice(1);
  delete c.journey;
  delete c.plan;
  c.head -= s.vehicles[g.vehicleId].length + COUPLER_GAP;
  d.vehicleIds.push(g.vehicleId);
  g.phase = 'returning';
  g.missed = false;
  emit(s, `Expressgutwagen dem ${expressLabel(s)} beigestellt.`, 'success');
}
