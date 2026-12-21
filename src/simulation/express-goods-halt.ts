import type { Consist, GameState, ThroughTraffic } from '../shared/types';
import { emit } from './engine-events';
import {
  expressTrain,
  expressLabel,
  expressSite,
  expressGoodsAtTail,
} from './express-goods';
import { clock } from './special-trains';
import { setDown } from './wagon-handover';
import { industry } from './industries';
import { freightPlan } from './level-freight';

const wagonConsist = (s: GameState) =>
  s.consists.find((x) => x.vehicleIds.includes(s.expressGoods!.vehicleId));

export const pickupDue = (s: GameState, t: ThroughTraffic) =>
  t === expressTrain(s) &&
  s.expressGoods?.phase === 'detached' &&
  t.visit > s.expressGoods.detachedVisit;

export function expressGoodsAtHalt(
  s: GameState,
  t: ThroughTraffic,
  c: Consist,
) {
  if (expressGoodsAtTail(s, c)) return detachExpressGoods(s, t, c);
  if (pickupDue(s, t))
    emit(
      s,
      `${expressLabel(s)} hält bis ${clock(t.departAt)} Uhr. Den Expressgutwagen mit der Rangierlok an den Zugschluss schieben und „Dem ${expressLabel(s)} beistellen“.`,
    );
}

function detachExpressGoods(s: GameState, t: ThroughTraffic, c: Consist) {
  const error = setDown(s, c, [s.expressGoods!.vehicleId], 'express');
  if (error) {
    emit(s, `Expressgutwagen nicht abgekuppelt: ${error}`, 'warning');
    return;
  }
  const wagon = wagonConsist(s)!;
  wagon.movementMode = 'shunt';
  wagon.status = `Expressgut · zum ${expressSite(s)} zustellen`;
  s.expressGoods!.phase = 'detached';
  s.expressGoods!.detachedVisit = t.visit;
}

export function expressGoodsDeparture(s: GameState, t: ThroughTraffic) {
  if (!pickupDue(s, t)) return;
  s.expressGoods!.missed = true;
  const wagon = wagonConsist(s);
  if (wagon)
    wagon.status = `Expressgut · Abholung verpasst, nächster ${expressLabel(s)}`;
  emit(
    s,
    `${expressLabel(s)} fährt ohne Expressgutwagen ab. Der Wagen wartet auf den nächsten ${expressLabel(s)}.`,
    'warning',
  );
}

export function expressGoodsArchived(s: GameState, c: Consist) {
  const g = s.expressGoods;
  if (g?.phase !== 'returning' || !c.vehicleIds.includes(g.vehicleId)) return;
  c.vehicleIds = c.vehicleIds.filter((id) => id !== g.vehicleId);
  delete s.vehicles[g.vehicleId];
  s.orders = s.orders.filter((o) => o.vehicleId !== g.vehicleId);
  delete s.expressGoods;
  emit(
    s,
    `Expressgutwagen mit dem ${expressLabel(s)} zurück nach ${industry(freightPlan(s).express!.source, s).name}.`,
    'success',
  );
}
