import type { GameState, Network } from '../shared/types';
import { shownShare, storeLevel } from './stock-levels';
import { placeAssembly, point, transform } from './modular/assembly';
import type { PlacedPart } from './modular/assembly';
import { placedLogYardParts } from './sawmill-log-yard';
import { sawmillYard } from './sawmill-yard';
import { INDUSTRY_AREAS } from './industry-areas';

export { STOCK_STEPS, shownShare, stockLevel } from './stock-levels';

const SUPPLIES = Array.from({ length: 4 }, (_, i) => 'supplies-' + i);
const LOG_PARTS = ['logs', 'logs-cross'];
const BOARD_PARTS = [
  'boards-short',
  'finished-cross',
  'finished-long',
  'boards',
];
const storageId = (id: string) => `sawmill:storage:${id}`;
export const SAWMILL_STOCK_PARTS = [
  ...LOG_PARTS,
  ...BOARD_PARTS,
  ...SUPPLIES,
].map(storageId);

export type SawmillLevels = { logs: number; boards: number };

export function sawmillLevels(s: GameState): SawmillLevels {
  return {
    logs: storeLevel(s, 'saw', 'Rundholz'),
    boards: storeLevel(s, 'saw', 'Schnittholz'),
  };
}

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

export const sawmillSupplies = (level: number) =>
  millParts(shownShare(SUPPLIES, level)).flat();
