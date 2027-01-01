import type { GameState } from '../../shared/types';
import type { RegionDefinition } from './definition';
import { falkenriedRegion } from './falkenried';
import { validateDefinition } from './validation';

export const definitions = [falkenriedRegion] as const;
type NodeIds<R extends RegionDefinition> = R extends RegionDefinition
  ? keyof R['places'] | R['borders'][number]['id']
  : never;
export type RegisteredNode = NodeIds<(typeof definitions)[number]>;
export function regionIndex(regions: readonly RegionDefinition[]) {
  const stations = new Map<string, RegionDefinition>();
  const ids = new Set<string>();
  for (const r of regions) {
    if (ids.has(r.id)) throw Error('Doppelter Bezirk · ' + r.id);
    ids.add(r.id);
    validateDefinition(r);
    for (const id of Object.keys(r.places)) {
      if (stations.has(id)) throw Error('Mehrdeutige Stationskennung · ' + id);
      stations.set(id, r);
    }
  }
  return stations;
}
let byStation: ReturnType<typeof regionIndex> | undefined;
export function findRegion(id: string) {
  byStation ??= regionIndex(definitions);
  return byStation.get(id);
}
export function regionFor(id: string) {
  const r = findRegion(id);
  if (!r) throw Error('Kein Bezirk für ' + id);
  return r;
}
export function defaultRegion(): RegionDefinition {
  return falkenriedRegion;
}
export function operatingRegion(s: GameState) {
  if (!s.region) return defaultRegion();
  if (!s.levelId) throw Error('Regionalbetrieb ohne Dienstort');
  return regionFor(s.levelId);
}
export function isDistributor(s: GameState) {
  return !!s.region && s.levelId === operatingRegion(s).distribution.hub;
}
