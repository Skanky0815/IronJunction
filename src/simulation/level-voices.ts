import { stateLevel } from '../levels/catalog';
import type { GameState, LoadingSite } from '../shared/types';
import { speakerLabel } from '../shared/characters';
import { siteIndustry } from './industries';

export function driverOf(s: GameState, vehicleId: string) {
  const crew = stateLevel(s)?.voices;
  if (!crew) return;
  if (Object.hasOwn(crew.drivers, vehicleId)) return crew.drivers[vehicleId];
  let hash = 0;
  for (const ch of vehicleId) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  return crew.relief[hash % crew.relief.length];
}

export function siteCharacter(s: GameState, site: LoadingSite) {
  return stateLevel(s) && siteIndustry(site, s)?.contact;
}

export function dispatcherOf(s: GameState, neighbourId: string) {
  const level = stateLevel(s);
  if (
    !level ||
    !level.links.connections.some((c) => c.neighbour === neighbourId)
  )
    return;
  const assigned = level.voices.dispatchers;
  if (assigned && Object.hasOwn(assigned, neighbourId))
    return assigned[neighbourId];
  return [...level.sites, ...(level.partners ?? [])].find(
    (i) => i.external && i.id === neighbourId,
  )?.contact;
}

export function staffCall(s: GameState, post: 'inspector' | 'shunter') {
  const speaker = stateLevel(s)?.voices[post];
  const label = post === 'inspector' ? 'Bahnaufsicht' : 'Rangierer';
  return {
    from: speakerLabel(speaker, label),
    ...(speaker ? { speaker } : {}),
  };
}
