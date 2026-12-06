import { createWorld } from '../simulation/world';
import { emptyNetwork } from '../simulation/world-network';
import { bufferStop } from '../simulation/world-stop-markers';
import { waterCraneSites } from '../simulation/water-cranes';
import { falkenriedFleet, levelState, parked } from './kit';

export function falkenriedSiding(edgeId: string, buffer: string) {
  const source = createWorld().network,
    edge = source.edges[edgeId];
  const network = emptyNetwork();
  network.edges[edgeId] = structuredClone(edge);
  for (const id of [edge.from, edge.to])
    network.nodes[id] = structuredClone(source.nodes[id]);
  network.stopMarkers = [bufferStop(network, edgeId, buffer)];
  return network;
}

export const engineShedTrack = () =>
  falkenriedSiding('shed', 'Prellbock Lokschuppen');

export function t3BeforeWaterCrane() {
  const network = engineShedTrack();
  const [site] = waterCraneSites(network);
  const t3 = falkenriedFleet()['lok-01'];
  t3.water = 1500;
  const head = site.distance - 8 + t3.length / 2;
  const s = levelState(
    network,
    [t3],
    [parked('c1', [t3.id], 'shed', head, 'Bereit')],
  );
  s.paused = false;
  return s;
}
