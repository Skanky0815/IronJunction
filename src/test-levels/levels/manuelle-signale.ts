import type { TestLevel } from '../kit';
import { signalScene } from '../kit-signals';
import { applyCommand } from '../../simulation/engine';

function build(occupied: boolean) {
  const { s, c, track } = signalScene(1, occupied ? 'target' : undefined);
  if (!occupied)
    applyCommand(s, { type: 'movementMode', consistId: c.id, mode: 'train' });
  applyCommand(s, {
    type: 'driveTo',
    consistId: c.id,
    edgeId: track,
    distance: 160,
  });
  return s;
}

export const levels = (): TestLevel[] => [
  {
    id: 'signal-rangieren',
    title: { name: 'Manuelles Stellwerk', kind: 'T 3 an G 11190 heranfahren' },
    build: () => build(true),
  },
  {
    id: 'signal-zugfahrt',
    title: { name: 'Manuelles Stellwerk', kind: 'Zugfahrt ins freie Gleis' },
    build: () => build(false),
  },
];
