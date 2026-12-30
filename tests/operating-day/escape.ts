import type { Consist, GameState, ShuntStep } from '../../src/shared/types';
import type { Goal } from '../../src/simulation/engine-guards';
import { driveDirect, stands } from '../../src/simulation/shunting-stands';

export function wayAround(
  s: GameState,
  c: Consist,
  goal: Goal,
  label: string,
): ShuntStep[] | null {
  const start = { train: { ...c, movementMode: 'shunt' as const }, steps: [] };
  const last: ShuntStep = { kind: 'drive', ...goal, label };
  for (const node of [start, ...stands(s, start)])
    if (driveDirect(s, node.train, goal)) return [...node.steps, last];
  return null;
}
