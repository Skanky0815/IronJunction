import { copyFacilities } from './kit-subset';
import { createWorld } from '../simulation/world';
import { emptyNetwork } from '../simulation/network-kit';
import { bufferStop } from '../simulation/track-markers';
import { waterCraneSites } from '../simulation/water-cranes';
import { falkenriedFleet, levelState, parked } from './kit';

export function falkenriedSiding(edgeId: string, buffer: string) {
  const source = createWorld().network,
    edge = source.edges[edgeId];
  const network = emptyNetwork();
  network.edges[edgeId] = structuredClone(edge);
  for (const id of [edge.from, edge.to])
    network.nodes[id] = structuredClone(source.nodes[id]);
  copyFacilities(source, network);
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
