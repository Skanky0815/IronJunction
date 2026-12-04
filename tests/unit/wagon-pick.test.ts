import { expect, it } from 'vitest';
import { g10GameSetup } from '../../src/review/g10-game-setup';
import { omkGameSetup } from '../../src/review/omk-game-setup';
import { vehiclePoses } from '../../src/simulation/track';
import { pickVehicle } from '../../src/rendering/world-view-pick';

it('priorisiert die sichtbare Wagenfläche vor dem Klickrand des Nachbargleises', () => {
  for (const [s, id] of [
    [g10GameSetup(), 'wagen-05'],
    [omkGameSetup(), 'wagen-02'],
  ] as const) {
    const pose = vehiclePoses(s).find((p) => p.id === id)!;
    for (const scale of [0.4, 0.8, 3, 16])
      expect(pickVehicle(s, { x: pose.x, y: pose.y - 0.8 }, scale)).toEqual({
        kind: 'vehicle',
        id,
      });
  }
});
