import { plazaPaving } from './town-house-oval';
import { stationWalkShapes } from './town-house-station-walk';
import { innSidewalkShapes } from './town-house-inn-sidewalk';
import { settlementHouses } from './settlement-layout';
import type { Settlement, TownPaving } from '../levels/scenery';
import { box } from './platform-primitives';
export function stationPavingShapes(plan: Settlement, data: TownPaving) {
  const paving = (x: number, y: number, width: number, depth: number) =>
    box(x, y, 0.008, width, depth, 0.017, 0x8e8d80, 'paving');
  const inns = data.innWalk
    ? settlementHouses(plan).filter((s) => s.variant === 'inn')
    : [];
  return [
    ...inns.flatMap(innSidewalkShapes),
    ...plan.streets.map(({ x, y, width, depth }) => paving(x, y, width, depth)),
    ...(data.junctions ?? []).map((rect) => paving(...rect)),
    ...(data.plazas ?? []).flatMap(plazaPaving),
    ...stationWalkShapes(plan, data),
  ];
}
