import type { GameState, Network, SnapshotMessage } from '../shared/types';
import { depot } from '../simulation/level-depot';

export function snapshotWriter() {
  let previous: Network | undefined;
  return (source: GameState, requestId?: number): SnapshotMessage => {
    if (source.network !== previous || requestId !== undefined) {
      previous = source.network;
      return { type: 'snapshot', state: source, requestId };
    }
    const { network: full, ...state } = source;
    const { edges, ...network } = full;
    const table = depot(full)?.table;
    return {
      type: 'update',
      state,
      network,
      table: table && edges[table.edge],
    };
  };
}
