import { SERVICES } from '../shared/services';
import type {
  GameState,
  Network,
  TrackLine,
  LineBlockState,
} from '../shared/types';
import { dayOf } from './service-day';
export function initialLineBlocks(network: Network): GameState['lineBlocks'] {
  return network.lines
    .slice()
    .sort((a, b) => a.id.localeCompare(b.id))
    .map(initialLineBlock);
}

export function initialLineBlock({ id, running }: TrackLine): LineBlockState {
  return {
    id,
    direction: running ?? 'neutral',
    trains: [],
    offers: [],
    requests: [],
    accepted: [],
    arrivals: [],
  };
}

export function initialTrainNumbers(time: number) {
  return Object.fromEntries([
    ['day', dayOf(time)],
    ...SERVICES.map((id) => [id, 0]),
  ]) as GameState['trainNumbers'];
}
