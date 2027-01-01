import { COAL_PIVOTS } from '../../levels/westhafen/stock-displays';
import { storeState } from '../../simulation/economy-state';
import { cargoReviewCases } from '../cargo-review-cases';
import { cargoReviewState } from '../cargo-review-state';
import type { TestLevel } from '../kit';
import { levels as business } from './betriebsleben';

function coal(track: 'k2' | 'k3') {
  const sample = cargoReviewCases().find(
    (c) => c.commodity === 'Kohle' && c.wagon.key === 'omk',
  )!;
  const s = cargoReviewState(
    { ...sample, route: ['k2', 'grossstadt'] },
    'arbeit',
    1,
    'westhafen',
  );
  const c = s.consists[0];
  c.path = [{ edgeId: track, direction: 1 }];
  c.head =
    s.network.edges[track].geometry.length -
    COAL_PIVOTS[1] +
    s.vehicles[c.vehicleIds[0]].length / 2;
  storeState(s, 'k2', 'Kohle')!.amount = 162;
  s.time = 36001;
  s.paused = false;
  return s;
}
export function levels(): TestLevel[] {
  const scenes: TestLevel[] = (['k2', 'k3'] as const).map((track) => ({
    id: 'betrieb-' + track,
    title: {
      name: 'Westhafen · ' + track.toUpperCase(),
      kind: 'Kohleverladung',
    },
    build: () => coal(track),
  }));
  for (const level of business().filter((l) =>
    l.id.startsWith('betrieb-kisten'),
  )) {
    scenes.push({
      ...level,
      id: level.id.replace('kisten', 'kaikran'),
      title: { ...level.title, name: 'Frachtkai L1 · Kran' },
    });
  }
  return scenes;
}
