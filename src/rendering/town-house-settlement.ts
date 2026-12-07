import type { SettlementHouse } from './settlement-layout';
import { townSite } from './town-house-placement';
import { urbanBlockSites } from './town-house-urban-blocks';
import type { TownHouseSite } from './world-view-town-houses';

const CONVERTED = new Set(['estate', 'single-rear', 'double-rear', 'grocer']);
export const townSettlementHouse = (site: SettlementHouse) =>
  CONVERTED.has(site.variant);
export const TOWN_BLOCKS = [
  { x: 548.8, y: 237.7, count: 6, dx: -11.6, angle: Math.PI },
  { x: 604, y: 237.7, count: 5, dx: 11.6, angle: Math.PI },
];

export const TOWN_SETTLEMENT_SITES: TownHouseSite[] = [
  ...TOWN_BLOCKS.flatMap((block, group) =>
    Array.from({ length: block.count }, (_, i) =>
      townSite(
        block.x + i * block.dx,
        block.y,
        block.angle,
        'row',
        group * 7 + i,
      ),
    ),
  ),
  townSite(558.8, 239.3, -Math.PI / 2, 'corner', 8, 'KOLONIALWAREN · E. WEBER'),
  townSite(558.8, 250.9, -Math.PI / 2, 'row', 19),
  ...urbanBlockSites(),
];
