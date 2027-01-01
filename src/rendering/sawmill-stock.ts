import type { GameState, Network, LoadingSite } from '../shared/types';
import { shownShare, modelLevels } from './stock-levels';
import { placeAssembly, point, transform } from './modular/assembly';
import type { PlacedPart } from './modular/assembly';
import { placedLogYardParts } from './sawmill-log-yard';
import { sawmillYard } from './sawmill-yard';

import { objectSite, type BuildingSite } from './object-placement';

export { STOCK_STEPS, shownShare, stockLevel } from './stock-levels';

const SUPPLIES = Array.from({ length: 4 }, (_, i) => 'supplies-' + i);
const LOG_PARTS = ['logs', 'reserve-0', 'logs-cross', 'reserve-1'];
const BOARD_PARTS = [
  'dry-1',
  'boards-short',
  'dry-0',
  'dry-2',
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

export function sawmillLevels(s: GameState, building?: string): SawmillLevels {
  const [logs = 0, boards = 0] = modelLevels(s, 'mill', building);
  return { logs, boards };
}

function millParts(ids: string[], site: BuildingSite) {
  const centre = point(site.x, site.y, site.z),
    yard = sawmillYard();
  return ids.map((id) => {
    const part = {
      ...yard.find((p) => p.id === storageId(id))!,
      parent: undefined,
    };
    return placeAssembly({ id: 'sawmill:stock', parts: [part] }, {}).map(
      (p) => ({
        ...p,
        position: transform(p.position, centre, site.angle),
        angle: p.angle + site.angle,
      }),
    );
  });
}

export function sawmillStockParts(
  n: Network,
  levels: SawmillLevels,
  logTrack: LoadingSite,
  building?: string,
): PlacedPart[] {
  const site = objectSite(n, 'sawmill', building);
  if (!site) return [];
  const logs = [
    ...millParts(LOG_PARTS, site),
    ...placedLogYardParts(n, logTrack).map((p) => [p]),
  ];
  return [
    ...shownShare(logs, levels.logs),
    ...shownShare(millParts(BOARD_PARTS, site), levels.boards),
  ].flat();
}

export function sawmillSupplies(level: number, n: Network, building?: string) {
  const site = objectSite(n, 'sawmill', building);
  return site ? millParts(shownShare(SUPPLIES, level), site).flat() : [];
}
