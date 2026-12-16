import { emptyNetwork } from '../simulation/world-network';
import { withTurnouts } from './kit';
import type { GameState, Network } from '../shared/types';

function within(edgeIds: string[], ...ids: string[]) {
  return ids.every((id) => edgeIds.includes(id));
}

function trackSubset(source: Network, edgeIds: string[]) {
  const network = emptyNetwork();
  for (const id of edgeIds) {
    const edge = source.edges[id];
    network.edges[id] = edge;
    network.nodes[edge.from] = source.nodes[edge.from];
    network.nodes[edge.to] = source.nodes[edge.to];
  }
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
