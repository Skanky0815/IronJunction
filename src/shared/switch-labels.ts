import { interlockingPlan, switchOwner } from './level-interlocking';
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
  return network.switches
    .filter((sw) => ids.includes(sw.id))
    .sort((a, b) => {
      const pa = network.nodes[a.nodeId].point;
      const pb = network.nodes[b.nodeId].point;
      return pa.x - pb.x || pa.y - pb.y;
    });
}

export function switchNumber(network: Network, id: string) {
  const box = switchOwner(network, id);
  if (!box) return id;
  const numbering = interlockingPlan(network).numbering?.[box.id];
  if (numbering === 'listed') return String(box.switchIds.indexOf(id) + 1);
  if (numbering === 'identifier' && /^W[0-9]+$/.test(id))
    return String(Number(id.slice(1)));
  const index = localSwitches(network, box.switchIds).findIndex(
    (sw) => sw.id === id,
  );
  return index < 0 ? id : String(index + 1);
}

export function switchLabel(network: Network, id: string) {
  const box = switchOwner(network, id);
  return box ? `${box.id} · ${switchNumber(network, id)}` : id;
}
