import { townRowSites } from './town-rows';
import type { Town, TownHousing } from '../levels/scenery';
import type { SettlementHouse } from './settlement-layout';
import { townSite } from './town-house-placement';
import { urbanBlockSites } from './town-house-urban-blocks';
import type { TownHouseSite } from './world-view-town-houses';

export const townSettlementHouse = (site: SettlementHouse, data: Town) =>
  data.replace.includes(site.variant);
export const townSettlementSites = ({
  rows = [],
  blocks = [],
  buildings = [],
  frontages,
}: TownHousing): TownHouseSite[] => [
  ...rows.flatMap((block, group) =>
    Array.from({ length: block.count }, (_, i) =>
      townSite(
        block.x + i * block.dx,
        block.y + i * (block.dy ?? 0),
        block.angle,
        'row',
        (block.seed ?? group * 7) + i,
        block.signs?.[i],
      ),
    ),
  ),
  ...buildings.map((args) => townSite(...args)),
  ...urbanBlockSites(blocks),
  ...(frontages ? townRowSites(frontages.rows, frontages.shops) : []),
];
