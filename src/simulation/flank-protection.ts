import { signalControlsMovement } from './interlocking-system';
import type { Leg, Network, Signal, Switch } from '../shared/types';

export const FLANK_SEARCH_DISTANCE = 300;

export type FlankNeed = {
  protects: string;
  switches: { switchId: string; branch: string }[];
  signals: string[];
};

type Walk = { leg: Leg; travelled: number };

function endNode(network: Network, leg: Leg) {
  const edge = network.edges[leg.edgeId];
  return leg.direction === 1 ? edge.to : edge.from;
}

function governsBoth(network: Network, signal: Signal) {
  return (
    signalControlsMovement(network, signal, 'shunt') &&
    signalControlsMovement(network, signal, 'train')
  );
}

function protectingSignal(network: Network, leg: Leg) {
  const length = network.edges[leg.edgeId].geometry.length;
  const fromSwitch = (distance: number) =>
    leg.direction === 1 ? distance : length - distance;
  return network.signals
    .filter(
      (sig) =>
        sig.position.edgeId === leg.edgeId &&
        sig.position.direction === -leg.direction &&
        governsBoth(network, sig),
    )
    .sort(
      (a, b) =>
        fromSwitch(a.position.distance) - fromSwitch(b.position.distance),
    )[0];
}

function legAway(network: Network, nodeId: string, edgeId: string): Leg {
  return {
    edgeId,
    direction: network.edges[edgeId].from === nodeId ? 1 : -1,
  };
}

function continueAt(network: Network, walk: Walk, need: FlankNeed) {
  const nodeId = endNode(network, walk.leg);
  const travelled =
    walk.travelled + network.edges[walk.leg.edgeId].geometry.length;
  if (travelled > FLANK_SEARCH_DISTANCE) return [];
  const sw = network.switches.find((x) => x.nodeId === nodeId);
  if (sw && sw.branches.includes(walk.leg.edgeId)) {
    const guard = protectingSignal(network, legAway(network, nodeId, sw.stem));
    if (guard) need.signals.push(guard.id);
    else
      need.switches.push({
        switchId: sw.id,
        branch: sw.branches.find((b) => b !== walk.leg.edgeId)!,
      });
    return [];
  }
  const next = Object.values(network.edges).filter(
    (e) => e.id !== walk.leg.edgeId && (e.from === nodeId || e.to === nodeId),
  );
  return next.map((e) => ({ leg: legAway(network, nodeId, e.id), travelled }));
}

export function flankProtection(
  network: Network,
  sw: Switch,
  branch: string,
): FlankNeed {
  const need: FlankNeed = { protects: sw.id, switches: [], signals: [] };
  const queue: Walk[] = [
    { leg: legAway(network, sw.nodeId, branch), travelled: 0 },
  ];
  const visited = new Set<string>();
  while (queue.length) {
    const walk = queue.shift()!;
    if (walk.travelled > FLANK_SEARCH_DISTANCE) continue;
    if (visited.has(walk.leg.edgeId)) continue;
    visited.add(walk.leg.edgeId);
    const signal = protectingSignal(network, walk.leg);
    if (signal) need.signals.push(signal.id);
    else queue.push(...continueAt(network, walk, need));
  }
  return need;
}

function switchBetween(network: Network, from: Leg, to: Leg) {
  const sw = network.switches.find((x) => x.nodeId === endNode(network, from));
  if (!sw) return null;
  const used = new Set([from.edgeId, to.edgeId]);
  const unused = sw.branches.filter((b) => !used.has(b));
  return unused.length === 1 ? { sw, unused: unused[0] } : null;
}

export function flankNeeds(network: Network, path: Leg[]) {
  const needs: FlankNeed[] = [];
  for (let i = 0; i < path.length - 1; i++) {
    const found = switchBetween(network, path[i], path[i + 1]);
    if (found) needs.push(flankProtection(network, found.sw, found.unused));
  }
  return needs;
}
