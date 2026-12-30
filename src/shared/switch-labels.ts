import { coupledSwitch, leverOf } from './coupled-switches';
import { interlockingPlan, switchOwner } from './level-interlocking';
import { sortWestToEast } from './west-to-east';
import type { GameState, Network } from './types';

export function initialSwitchPositions(network: Network) {
  return Object.fromEntries(network.switches.map((sw) => [sw.id, sw.active]));
}

export function switchPosition(
  state: Pick<GameState, 'switchDefaults'>,
  id: string,
  branch: string,
) {
  return branch === state.switchDefaults[id] ? '+' : '−';
}

function localSwitches(network: Network, ids: string[]) {
  return sortWestToEast(
    network.switches.filter((sw) => ids.includes(sw.id)),
    (sw) => network.nodes[sw.nodeId].point,
  );
}

export function switchNumber(network: Network, id: string) {
  const box = switchOwner(network, id);
  if (!box) return id;
  const lever = leverOf(network, id);
  const levers = box.switchIds.filter(
    (other) => leverOf(network, other) === other,
  );
  const numbering = interlockingPlan(network).numbering?.[box.id];
  if (numbering === 'identifier' && /^W[0-9]+$/.test(lever))
    return String(Number(lever.slice(1)));
  const index = localSwitches(network, levers).findIndex(
    (sw) => sw.id === lever,
  );
  return index < 0 ? id : String(index + 1);
}

export function switchLabel(network: Network, id: string) {
  const box = switchOwner(network, id);
  return box ? `${box.id} · ${switchNumber(network, id)}` : id;
}

export function tongueLabel(network: Network, id: string) {
  const label = switchLabel(network, id);
  if (!coupledSwitch(network, id)) return label;
  return label + (leverOf(network, id) === id ? 'a' : 'b');
}
