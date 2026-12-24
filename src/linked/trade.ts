import type { Commodity, GameState } from '../shared/types';

export function trade(s: GameState, commodity: Commodity, amount: number) {
  const traded = s.linked!.traded;
  traded[commodity] = (traded[commodity] ?? 0) + amount;
}
