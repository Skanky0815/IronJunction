import type { GameState, Point } from '../../shared/types';
import { roadCrossings } from '../../rendering/road-crossing-site';
import {
  roadCrossingMotion,
  type RoadCrossingMotion,
} from '../../rendering/road-crossing-state';

export type Closing = { id: number; at: Point };
export type Barriers = readonly RoadCrossingMotion[];

const MAX_STEP_SECONDS = 5;

export function closingBarriers(prev: Barriers, state: GameState) {
  const crossings = roadCrossings(state.network);
  const known = prev.length === crossings.length ? prev : [];
  const barriers = crossings.map(({ site, second }, i) =>
    roadCrossingMotion(state, site, known[i], state.time, second),
  );
  const closing = crossings.flatMap(({ site }, id): Closing[] => {
    const before = known[id];
    if (!before || state.time - before.time > MAX_STEP_SECONDS) return [];
    const falling = barriers[id].open > 0 && barriers[id].open < before.open;
    return falling && state.time > before.time ? [{ id, at: site }] : [];
  });
  return { barriers, closing };
}
