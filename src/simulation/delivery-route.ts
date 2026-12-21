import { exchangeRun } from './exchange-plan';
import type { GameState } from '../shared/types';
import { freightPlan } from './level-freight';
import { duty } from './level-services';
import { industry } from './industries';

export function deliveryRoute(s: GameState) {
  const exchange = duty(s, 'exchange');
  if (exchange) {
    const run = exchangeRun(s);
    const yard = exchange.yard;
    return {
      name: industry(yard.destination, s).name,
      track: yard.drop.toUpperCase(),
      pickup: null,
      run,
      visit: run?.visit ?? 0,
      active: !!run,
    };
  }
  const { handover } = freightPlan(s);
  if (!handover || !s.network.stations?.[0]?.freightTrackIds.length)
    return null;
  return {
    name: industry(handover, s).name,
    track: null,
    pickup: handover,
    run: undefined,
    visit: s.freight?.visit ?? 0,
    active: true,
  };
}
export function deliveryReason(s: GameState) {
  const route = deliveryRoute(s);
  if (!route) return 'An diesem Bahnhof ist keine Fahrzeuglieferung möglich.';
  if (!route.active)
    return 'Für die Anlieferung muss der Güterfahrplan aktiv sein.';
  return null;
}
