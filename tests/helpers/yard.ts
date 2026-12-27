import type { GameState } from '../../src/shared/types';
import { applyCommand } from '../../src/simulation/engine';
export function yard(s: GameState, edge: 'g0' | 'g1' | 'g2' | 'g3' | 'g4') {
  const positions: Record<string, string> = ['g0', 'g1'].includes(edge)
    ? { W01: 'g1w', W15: 'g1w', W09: 'g1e', W12: edge, W05: edge }
    : {
        W01: 'ab',
        W15: 'ekwSlip',
        W09: 'cd2',
        W02: edge === 'g2' ? 'g2w' : 'ab2',
        W06: edge === 'g2' ? 'g2' : 'cd',
        W08: edge === 'g4' ? 'g4' : 'g3',
        W04: edge === 'g4' ? 'g4o' : 'g3',
      };
  for (const [id, branch] of Object.entries(positions)) {
    if (s.network.switches.find((sw) => sw.id === id)!.active !== branch)
      applyCommand(s, { type: 'switch', switchId: id });
  }
}
