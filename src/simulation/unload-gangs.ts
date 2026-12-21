import type { CargoOrder, GameState, IndustryId } from '../shared/types';
import { industry, openAt, siteIndustry } from './industries';

export const WAITING_FOR_GANG = 'Wartet auf Arbeitskolonne';
export const DEFAULT_UNLOAD_GANGS = 1;

export function gangCapacity(id: IndustryId, s: GameState) {
  const config = industry(id, s);
  return config.workGangs ?? config.unloadGangs ?? DEFAULT_UNLOAD_GANGS;
}

export function needsGang(o: CargoOrder, s: GameState) {
  return (
    o.operation === 'unload' || siteIndustry(o.site, s).workGangs !== undefined
  );
}

const atIndustry = (o: CargoOrder, id: IndustryId, s: GameState) =>
  siteIndustry(o.site, s).id === id;

export function gangsBusy(s: GameState, id: IndustryId) {
  return s.orders.filter(
    (o) => o.phase === 'working' && needsGang(o, s) && atIndustry(o, id, s),
  ).length;
}

export function gangsFree(s: GameState, id: IndustryId) {
  return Math.max(0, gangCapacity(id, s) - gangsBusy(s, id));
}

export function gangStatus(
  s: GameState,
  id: IndustryId,
  waiting: (o: CargoOrder) => boolean,
) {
  const config = industry(id, s);
  if (!openAt(config.loading, s.time)) return { closed: true as const };
  return {
    closed: false as const,
    total: gangCapacity(id, s),
    busy: gangsBusy(s, id),
    free: gangsFree(s, id),
    waiting: s.orders.filter((o) => atIndustry(o, id, s) && waiting(o)).length,
  };
}

export function oldestFirst(a: CargoOrder, b: CargoOrder) {
  return (a.parkedAt ?? 0) - (b.parkedAt ?? 0) || a.id.localeCompare(b.id);
}
