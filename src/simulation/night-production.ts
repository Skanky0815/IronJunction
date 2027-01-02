import type { GameState, IndustryState, RecipeState } from '../shared/types';
import { EPSILON } from './economy-state';
import { blocked, finishBatch, startBatch } from './economy-production';
import {
  HOUR,
  industry,
  type Hours,
  type IndustryConfig,
  type RecipeConfig,
} from './industries';
import { DAY, dayOf } from './service-day';

export function openSeconds(hours: Hours, from: number, to: number) {
  let open = 0;
  for (let day = dayOf(from); day <= dayOf(to); day++)
    for (const [start, end] of hours) {
      const low = Math.max(from, day * DAY + start * HOUR);
      const high = Math.min(to, day * DAY + end * HOUR);
      open += Math.max(0, high - low);
    }
  return open;
}

function finishRunning(
  state: IndustryState,
  recipe: RecipeConfig,
  r: RecipeState,
  open: number,
) {
  if (!r.running) return open;
  const left = recipe.duration - r.elapsed;
  if (open < left - EPSILON) {
    r.elapsed += open;
    return 0;
  }
  finishBatch(state, recipe, r);
  return open - left;
}

function runRecipe(
  s: GameState,
  config: IndustryConfig,
  state: IndustryState,
  recipe: RecipeConfig,
  r: RecipeState,
  open: number,
) {
  const rest = finishRunning(state, recipe, r, open);
  const batches = Math.floor(rest / recipe.duration + EPSILON);
  for (let i = 0; i < batches && !blocked(s, state, recipe, config); i++) {
    startBatch(state, recipe, r);
    finishBatch(state, recipe, r);
  }
}

export function produceOvernight(
  s: GameState,
  from: number,
  to: number,
  opening = false,
) {
  for (const state of s.economy.industries) {
    const config = industry(state.id, s);
    if (opening && !config.produceBeforeStart) continue;
    const open = openSeconds(config.hours, from, to);
    config.recipes.forEach((recipe, i) =>
      runRecipe(s, config, state, recipe, state.recipes[i], open),
    );
  }
}
