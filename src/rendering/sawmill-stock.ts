import type { Commodity } from '../shared/economy-types';
import type { GameState, Network } from '../shared/types';
import { storeState } from '../simulation/economy-state';
import { industry } from '../simulation/industries';
import { placeAssembly, point, transform } from './modular/assembly';
import type { PlacedPart } from './modular/assembly';
import { placedLogYardParts } from './sawmill-log-yard';
import { sawmillYard } from './sawmill-yard';
import { INDUSTRY_AREAS } from './industry-areas';

export const STOCK_STEPS = 4;
const LOG_PARTS = ['logs', 'logs-cross'];
const BOARD_PARTS = [
  'boards-short',
  'finished-cross',
  'finished-long',
  'boards',
];
const storageId = (id: string) => `sawmill:storage:${id}`;
export const SAWMILL_STOCK_PARTS = [...LOG_PARTS, ...BOARD_PARTS].map(
  storageId,
);

export type SawmillLevels = { logs: number; boards: number };

export function stockLevel(amount: number, capacity: number) {
  if (amount <= 0.01 || capacity <= 0) return 0;
  const share = Math.min(1, amount / capacity);
  return Math.min(STOCK_STEPS, Math.max(1, Math.round(share * STOCK_STEPS)));
}

function level(s: GameState, commodity: Commodity) {
  const store = storeState(s, 'saw', commodity),
    config = industry('saw').stores.find((x) => x.commodity === commodity);
  return store && config ? stockLevel(store.amount, config.capacity) : 0;
}

export function sawmillLevels(s: GameState): SawmillLevels {
  return { logs: level(s, 'Rundholz'), boards: level(s, 'Schnittholz') };
}

export const shownShare = <T>(items: T[], step: number) =>
  items.slice(0, Math.ceil((items.length * step) / STOCK_STEPS));

function millParts(ids: string[]) {
  const area = INDUSTRY_AREAS.find((a) => a.id === 'saw')!,
    centre = point(area.x + area.w / 2, area.y + area.h / 2),
    yard = sawmillYard();
  return ids.map((id) => {
    const part = {
      ...yard.find((p) => p.id === storageId(id))!,
      parent: undefined,
    };
    return placeAssembly({ id: 'sawmill:stock', parts: [part] }, {}).map(
      (p) => ({ ...p, position: transform(p.position, centre, 0) }),
    );
  });
}

export function sawmillStockParts(
  n: Network,
  levels: SawmillLevels,
): PlacedPart[] {
  const logs = [
    ...millParts(LOG_PARTS),
    ...placedLogYardParts(n).map((p) => [p]),
  ];
  return [
    ...shownShare(logs, levels.logs),
    ...shownShare(millParts(BOARD_PARTS), levels.boards),
  ].flat();
}
