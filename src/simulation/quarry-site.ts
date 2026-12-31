import { heightAt } from './track-height';
import { loadingSection } from './loading-siding';
import type { Consist, LoadingSite, GameState, Network } from '../shared/types';
import { sample } from './geometry';
import { vehiclePoses } from './track';

export const QUARRY_OPEN_TIME = 1.4;
export const QUARRY_CLOSE_TIME = 1.2;
export function findQuarrySite(network: Network, track?: string) {
  if (track === undefined) {
    const tracks = Object.keys(network.edges).filter(
      (id) => loadingSection(id, network)?.bounds.kind === 'chute',
    );
    if (tracks.length !== 1) return;
    track = tracks[0];
  }
  const geometry = network.edges[track]?.geometry;
  const section = loadingSection(track, network);
  const b = section?.bounds;
  const offset = b?.kind === 'chute' ? b.offset : section?.boardCrane?.offset;
  if (
    !geometry ||
    offset === undefined ||
    offset < 0 ||
    offset > geometry.length
  )
    return;
  const distance = geometry.length - offset;
  return {
    edgeId: track as LoadingSite,
    distance,
    ...sample(geometry, distance),
    z: heightAt(geometry, distance),
  };
}
export function quarrySite(network: Network, track?: string) {
  const site = findQuarrySite(network, track);
  if (!site) throw Error('Keine eindeutige Schütte für diesen Auftrag.');
  return site;
}
export function quarryOrder(s: GameState, c: Consist) {
  const q = c.quarry;
  return q && s.orders.find((o) => o.id === q.orderIds[q.index]);
}
export function quarryBusy(s: GameState, track: LoadingSite) {
  return s.consists.some((c) => quarryOrder(s, c)?.site === track);
}
export function underQuarry(
  s: GameState,
  vehicleId: string,
  track?: LoadingSite,
) {
  const p = vehiclePoses(s).find((p) => p.id === vehicleId);
  if (!p || p.offstage) return false;
  if (track !== undefined && p.edgeId !== track) return false;
  const site = findQuarrySite(s.network, p.edgeId);
  return !!site && Math.abs(p.distance - site.distance) < 0.1;
}
