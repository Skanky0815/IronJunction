import type { Vehicle } from '../shared/types';
import { levelNetwork, levelState, parked, straight } from './kit';
function comparisonTrack(name: string, length: number) {
  const start = { x: 0, y: 0 },
    end = { x: length, y: 0 };
  return levelNetwork({ start, end }, [
    {
      id: 'vergleich',
      name: name + ' · Vergleichsgleis',
      from: 'start',
      to: 'end',
      shuntOnly: true,
      segments: straight(start, end),
    },
  ]);
}
export function locoComparison(
  name: string,
  fleet: Vehicle[],
  length: number,
  first: number,
  spacing: number,
) {
  const trains = fleet.map((v, i) =>
    parked(
      'probe-' +
        (fleet.some(
          (other) => other !== v && other.administration === v.administration,
        )
          ? v.id
          : v.administration),
      [v.id],
      'vergleich',
      first + spacing * i,
      v.owner,
    ),
  );
  const state = levelState(comparisonTrack(name, length), fleet, trains);
  state.paused = true;
  return state;
}
