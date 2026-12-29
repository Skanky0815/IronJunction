import { startStation } from '../../simulation/district';
import { applyCommand } from '../../simulation/engine';
import { wagonClasses } from '../../simulation/wagon-classes';
import type { TestLevel } from '../kit';

function waitingStock() {
  const s = startStation('falkenried', false);
  s.time = 10 * 3600;
  s.paused = false;
  const { model } = wagonClasses.find((c) => c.key === 'omk')!;
  for (let i = 0; i < 2; i++) applyCommand(s, { type: 'buyVehicle', model });
  return s;
}

export const level: TestLevel = {
  id: 'uebergabe-sammeln',
  title: { name: 'Falkenried', kind: 'Wagen beim Nachbarn sammeln' },
  build: waitingStock,
};
