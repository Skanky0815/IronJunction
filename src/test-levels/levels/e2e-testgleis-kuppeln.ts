import { applyCommand, tick } from '../../simulation/engine';
import { testgleisState } from './e2e-testgleis';
import type { TestLevel } from '../kit';
import type { GameState } from '../../shared/types';

const MAX_TICKS = 20000;

function stopped(s: GameState) {
  const t3 = s.consists.find((c) => c.id === 't3')!;
  return !t3.journey && t3.target === null && t3.speed === 0;
}

function build() {
  const s = testgleisState();
  s.paused = false;
  applyCommand(s, {
    type: 'driveTo',
    consistId: 't3',
    edgeId: 'gleis2',
    distance: 300,
  });
  for (let i = 0; i < MAX_TICKS && !stopped(s); i++) tick(s);
  if (!stopped(s)) throw Error('T 3 erreicht die Wagen auf Gleis 2 nicht.');
  s.paused = true;
  return s;
}

export const level: TestLevel = {
  id: 'e2e-testgleis-kuppeln',
  title: { name: 'Testgleis', kind: 'T 3 vor den Wagen auf Gleis 2' },
  build,
};
