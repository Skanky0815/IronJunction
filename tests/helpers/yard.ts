import type { GameState } from '../../src/shared/types';
import { applyCommand } from '../../src/simulation/engine';
// Operate the real levers for a complete ladder route; no direct state edits.
export function yard(s: GameState, edge: 'g1' | 'g2' | 'g3' | 'g4') {
  const positions: Record<string, string> =
    edge === 'g1'
      ? { W01: 'g1', W04: 'g1' }
      : {
          W01: 'ab',
          W04: 'cd2',
          W02: edge === 'g2' ? 'g2' : 'ab2',
          W03: edge === 'g2' ? 'g2' : 'cd',
          W08: edge === 'g4' ? 'g4' : 'g3',
          W09: edge === 'g4' ? 'g4' : 'g3',
        };
  for (const [id, branch] of Object.entries(positions)) {
    if (s.network.switches.find((sw) => sw.id === id)!.active !== branch)
      applyCommand(s, { type: 'switch', switchId: id });
  }
}
