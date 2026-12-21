import { startStation } from '../../simulation/district';
import { loadingZone } from '../../simulation/loading-zones';
import { tick, FIXED_DT } from '../../simulation/engine-tick';
import type { GameState } from '../../shared/types';
import { parked, type TestLevel } from '../kit';

export function unloading() {
  const s = startStation('kleinwalde', false);
  delete s.lineBlocks[0].block;
  s.lineBlocks[0].direction = 'neutral';
  const ids = s.consists[0].vehicleIds.splice(3);
  s.consists.push(
    parked('c2', ids.slice(0, 2), 'kwRamp', 30, 'Bereit'),
    parked('c3', [ids[2]], 'kwCoal', 11, 'Bereit'),
  );
  return s;
}

export function atTimberYard(s: GameState) {
  const open = s.consists.find((c) => c.id === 'c3')!;
  open.path = [{ edgeId: 'loading', direction: 1 }];
  open.head = loadingZone(s.network, 'loading').high - 1;
}

export function advanceLoading(s: GameState, seconds: number) {
  s.paused = false;
  for (let i = 0; i < Math.round(seconds / FIXED_DT); i++) tick(s);
  s.paused = true;
}

export function levels(): TestLevel[] {
  return [779, 1260, 2637].map((seconds) => ({
    id: 'e2e-kleinwalde-laden-' + seconds,
    title: { name: 'Kleinwalde', kind: 'Ladezyklus · ' + seconds + ' s' },
    build: () => {
      const s = unloading();
      advanceLoading(s, Math.min(seconds, 1260));
      if (seconds > 1260) {
        atTimberYard(s);
        advanceLoading(s, seconds - 1260);
      }
      return s;
    },
  }));
}
