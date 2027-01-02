import { runFeatures } from '../../simulation/operating-runs';
import type { GameState } from '../../shared/types';
import { industry } from '../../simulation/industries';

export function navigationFor(state: GameState) {
  const { network, economy } = state;
  const config = network.stations?.[0]?.navigation;
  const sections = config?.sections ?? [
    'orders',
    'line',
    'cashbook',
    'templates',
  ];
  const local = economy.industries.filter(
    (i) => !industry(i.id, state).external,
  );
  const first = local.find((i) => i.id === config?.firstIndustry) ?? local[0];
  return {
    timetable: runFeatures(state).timetable,
    industry: first?.id,
    orders: (sections.includes('orders') || !!state.region) && local.length > 0,
    line:
      (state.region || sections.includes('line')) &&
      network.portals.some((p) => p.link.kind === 'virtual'),
    cashbook: sections.includes('cashbook'),
    templates: sections.includes('templates'),
  };
}
