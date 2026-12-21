import { facilities, networkLevel } from '../levels/catalog';
import { depot, shedStands } from '../simulation/level-depot';
import { emptyNetwork } from '../simulation/network-kit';
import { withTurnouts } from './kit';
import type { GameState, Network } from '../shared/types';

function within(edgeIds: string[], ...ids: string[]) {
  return ids.every((id) => edgeIds.includes(id));
}

function subsetCranes(source: Network, network: Network) {
  return facilities(source)?.cranes?.filter(
    (c) =>
      network.edges[c.track] &&
      (c.kind !== 'water' || !c.secondTrack || network.edges[c.secondTrack]),
  );
}
function subsetDiamonds(source: Network, network: Network) {
  return facilities(source)?.diamonds?.filter((d) =>
    [...d.tracks, ...(d.kind === 'scissors' ? d.outer : [])].every(
      (id) => network.edges[id],
    ),
  );
}
function copyMapObjects(source: Network, network: Network) {
  const map = facilities(source);
  if (map) {
    const cleaning = map.cleaning?.filter((p) => network.edges[p.track]);
    const objects = map.objects.filter((obj) =>
      obj.tracks?.some((id) => network.edges[id]),
    );
    const yards = map.yards?.filter((y) =>
      y.tracks.some((t) => network.edges[t.edge]),
    );
    const platforms = map.platforms?.filter(
      (p) => p.tracks?.length && p.tracks.every((id) => network.edges[id]),
    );
    const cranes = subsetCranes(source, network);
    const diamonds = subsetDiamonds(source, network);
    const groups = [objects, yards, platforms, cranes, cleaning, diamonds];
    if (groups.some((g) => g?.length))
      network.isolatedFacilities = structuredClone({
        objects,
        diamonds,
        ...(cleaning?.length ? { cleaning } : {}),
        ...(cranes?.length ? { cranes } : {}),
        yards,
        ...(platforms?.length ? { platforms } : {}),
      });
  }
}
export function copyFacilities(source: Network, network: Network) {
  network.isolatedServiceLevel =
    networkLevel(source)?.id ?? source.isolatedServiceLevel;
  network.isolatedLoadingLevel =
    networkLevel(source)?.id ?? source.isolatedLoadingLevel;
  copyMapObjects(source, network);
  const plan = depot(source);
  if (!plan) return;
  const stands = shedStands(source)
    .filter(({ track }) => network.edges[track])
    .map((stand) => ({ ...stand }));
  if (
    !stands.length &&
    !network.isolatedFacilities?.cranes?.some((c) => c.kind === 'sand')
  )
    return;
  network.isolatedDepot = { service: { ...plan.service }, stands };
}

function trackSubset(source: Network, edgeIds: string[]) {
  const network = emptyNetwork();
  for (const id of edgeIds) {
    const edge = source.edges[id];
    network.edges[id] = edge;
    network.nodes[edge.from] = source.nodes[edge.from];
    network.nodes[edge.to] = source.nodes[edge.to];
  }
  network.crossings = source.crossings.filter(
    (c) =>
      c.members.every((m) => network.edges[m.edgeId]) &&
      (!c.slip || network.edges[c.slip]),
  );
  copyFacilities(source, network);
  network.switches = source.switches.filter((sw) =>
    within(edgeIds, sw.stem, ...sw.branches),
  );
  return network;
}

function equipmentSubset(source: Network, network: Network, edgeIds: string[]) {
  const switchIds = network.switches.map((sw) => sw.id);
  network.signals = source.signals.filter((s) =>
    within(edgeIds, s.position.edgeId),
  );
  const boxes = new Set(network.signals.map((s) => s.interlockingId));
  network.interlockings = source.interlockings
    .filter((box) => boxes.has(box.id))
    .map((box) => ({
      ...box,
      switchIds: box.switchIds.filter((id) => switchIds.includes(id)),
    }));
  network.stopMarkers = source.stopMarkers.filter((m) =>
    within(edgeIds, m.position.edgeId),
  );
  return network;
}

export function networkSubset(source: Network, edgeIds: string[]) {
  return withTurnouts(
    equipmentSubset(source, trackSubset(source, edgeIds), edgeIds),
  );
}

export function stateSubset(s: GameState, edgeIds: string[]) {
  s.network = networkSubset(s.network, edgeIds);
  s.consists = s.consists.filter(
    (c) => !c.offstage && c.path.every((l) => edgeIds.includes(l.edgeId)),
  );
  const kept = new Set(s.consists.flatMap((c) => c.vehicleIds));
  s.vehicles = Object.fromEntries(
    Object.entries(s.vehicles).filter(([id]) => kept.has(id)),
  );
  s.orders = s.orders.filter((o) => kept.has(o.vehicleId));
  s.transfers.parkedWagons = s.transfers.parkedWagons.filter((w) =>
    kept.has(w.vehicleId),
  );
  s.blockPosts = [];
  s.lineBlocks = [];
  s.paused = true;
  return s;
}
