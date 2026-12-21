import { createWorld } from '../simulation/world';
import { storeState } from '../simulation/economy-state';
import { industry } from '../simulation/industries';
import type { Commodity } from '../shared/economy-types';
import { stateSubset } from './kit-subset';

function fill(
  s: ReturnType<typeof createWorld>,
  commodity: Commodity,
  share: number,
) {
  const capacity = industry('saw', s).stores.find(
    (x) => x.commodity === commodity,
  )!.capacity;
  storeState(s, 'saw', commodity)!.amount = capacity * share;
}

export function sawmillStock(logs: number, boards: number) {
  const s = createWorld();
  fill(s, 'Rundholz', logs);
  fill(s, 'Stückgut', boards);
  fill(s, 'Schnittholz', boards);
  s.consists = s.consists.filter((c) =>
    c.vehicleIds.every((id) => s.vehicles[id].kind === 'locomotive'),
  );
  return stateSubset(s, ['saw', 'sawLogs']);
}
