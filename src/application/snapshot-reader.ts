import type { GameState, Network, SnapshotMessage } from '../shared/types';

export function snapshotReader() {
  let base: Network['edges'] | undefined;
  return (message: SnapshotMessage): GameState => {
    if (message.type === 'snapshot') {
      base = message.state.network.edges;
      return message.state;
    }
    if (!base) throw Error('Gleisnetz für Aktualisierung fehlt.');
    const { state, network, table } = message;
    const edges = table ? { ...base, [table.id]: table } : base;
    return { ...state, network: { ...network, edges } };
  };
}
