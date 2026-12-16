import { nextEconomyId } from '../../simulation/economy-state';
import { createWorld } from '../../simulation/world';
import type { TestLevel } from '../kit';

export const level: TestLevel = {
  id: 'auftragsgruppen-vorschau',
  title: { name: 'Falkenried', kind: 'Gruppierte Aufträge' },
  build: () => {
    const state = createWorld();
    const gravel = state.economy.transports.find(
      (t) => t.commodity === 'Schotter',
    )!;
    gravel.amount = 20;
    state.economy.transports.push({
      ...gravel,
      id: nextEconomyId(state, 'T'),
      amount: 25,
    });
    state.paused = true;
    return state;
  },
};
