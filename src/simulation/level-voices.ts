import { findRegion } from '../levels/regions';
import { stateLevel } from '../levels/catalog';
import type { GameState, LoadingSite, TrainRun } from '../shared/types';
import { speakerLabel } from '../shared/characters';
import { variantHash } from './vehicle-variants';
import { siteIndustry } from './industries';

export function driverOf(s: GameState, vehicleId: string, train?: TrainRun) {
  const crew = stateLevel(s)?.voices;
  if (!crew) return;
  if (train && train.category !== 'Üb' && train.category !== 'Lz') {
    const key = `${s.trainNumbers.day}:${train.category}:${train.number}`;
    const roll = variantHash(key, s.seed, 'driver');
    return crew.relief[Math.floor(roll * crew.relief.length)];
  }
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
  const dispatcher = findRegion(level.id)?.places[neighbourId]?.dispatcher;
  if (dispatcher) return dispatcher;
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
