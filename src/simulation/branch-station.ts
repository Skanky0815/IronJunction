import { branchStock, type BranchId } from '../levels/network/branch-yards';
import type { GameState } from '../shared/types';
export function branchAt(s: GameState, id: string): id is BranchId {
  return (
    s.levelId === 'falkenried' &&
    Object.hasOwn(branchStock, id) &&
    !!s.linked?.freightRun?.branches?.some((site) => site.id === id)
  );
}
