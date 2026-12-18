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
  const local = economy.industries.filter((i) => !industry(i.id).external);
  const first = local.find((i) => i.id === config?.firstIndustry) ?? local[0];
  const timetable = config?.timetable ?? 'log';
  return {
    timetable: timetable === 'runs' && !state.westhafenRuns ? null : timetable,
    industry: first?.id,
    orders: sections.includes('orders') && local.length > 0,
    line:
      sections.includes('line') &&
      network.portals.some((p) => p.link.kind === 'virtual'),
    cashbook: sections.includes('cashbook'),
    templates: sections.includes('templates'),
  };
}
