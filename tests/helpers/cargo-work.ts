import type { GameState } from '../../src/shared/types';
import { applyCommand } from '../../src/simulation/engine';
import { startCargo } from '../../src/simulation/cargo';
import { quarryOrders } from '../../src/simulation/quarry-loading';

export function startWork(s: GameState, consistId: string) {
  const c = s.consists.find((x) => x.id === consistId)!;
  if (quarryOrders(s, c).length)
    return applyCommand(s, { type: 'cargo', consistId });
  startCargo(s, c);
}
