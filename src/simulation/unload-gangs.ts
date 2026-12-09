import type { CargoOrder, GameState, IndustryId } from '../shared/types';
import { industry, openAt, siteIndustry } from './industries';

export const WAITING_FOR_GANG = 'Wartet auf Arbeitskolonne';
export const DEFAULT_UNLOAD_GANGS = 1;

export function gangCapacity(id: IndustryId) {
  return industry(id).unloadGangs ?? DEFAULT_UNLOAD_GANGS;
}

const atIndustry = (o: CargoOrder, id: IndustryId) =>
  siteIndustry(o.site).id === id;

export function gangsBusy(s: GameState, id: IndustryId) {
  return s.orders.filter(
    (o) =>
      o.phase === 'working' && o.operation === 'unload' && atIndustry(o, id),
  ).length;
}

export function gangsFree(s: GameState, id: IndustryId) {
  return Math.max(0, gangCapacity(id) - gangsBusy(s, id));
}

export function gangStatus(
  s: GameState,
  id: IndustryId,
  waiting: (o: CargoOrder) => boolean,
) {
  const config = industry(id);
  if (!openAt(config.loading, s.time)) return { closed: true as const };
  return {
    closed: false as const,
    total: gangCapacity(id),
    busy: gangsBusy(s, id),
    free: gangsFree(s, id),
    waiting: s.orders.filter((o) => atIndustry(o, id) && waiting(o)).length,
  };
}

export function oldestFirst(a: CargoOrder, b: CargoOrder) {
  return (a.parkedAt ?? 0) - (b.parkedAt ?? 0) || a.id.localeCompare(b.id);
}
