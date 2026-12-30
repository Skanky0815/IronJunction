import { switchOwner } from './level-interlocking';
import { sortWestToEast } from './west-to-east';
import type { Network, Switch } from './types';

const CROSSOVER_LENGTH = 100;

function hasStop(network: Network, edgeId: string) {
  return [...network.signals, ...network.stopMarkers].some(
    (item) => item.position.edgeId === edgeId,
  );
}

function crossoverPartner(network: Network, sw: Switch) {
  const link = sw.branches[1];
  const box = switchOwner(network, sw.id);
  if (!box || hasStop(network, link)) return undefined;
  if (network.edges[link].geometry.length > CROSSOVER_LENGTH) return undefined;
  return network.switches.find(
    (x) =>
      x.id !== sw.id && x.branches[1] === link && box.switchIds.includes(x.id),
  );
}

export function coupledSwitch(network: Network, id: string) {
  const sw = network.switches.find((x) => x.id === id);
  return sw && crossoverPartner(network, sw);
}

export function coupledPosition(network: Network, id: string, branch: string) {
  const partner = coupledSwitch(network, id);
  if (!partner) return undefined;
  const [straight, link] = partner.branches;
  return { id: partner.id, branch: branch === link ? link : straight };
}

export function leverOf(network: Network, id: string) {
  const partner = coupledSwitch(network, id);
  if (!partner) return id;
  const pair = network.switches.filter((x) => [id, partner.id].includes(x.id));
  return sortWestToEast(pair, (x) => network.nodes[x.nodeId].point)[0].id;
}
