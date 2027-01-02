import type {
  GameState,
  IndustryState,
  ProductionStatus,
  RecipeState,
} from '../shared/types';
import { EPSILON, reservedAt, transfer } from './economy-state';
import {
  industry,
  openAt,
  type IndustryConfig,
  type RecipeConfig,
} from './industries';

function storeOf(state: IndustryState, commodity: string) {
  return state.stores.find((x) => x.commodity === commodity)!;
}

export function blocked(
  s: GameState,
  state: IndustryState,
  recipe: RecipeConfig,
  config: IndustryConfig,
): ProductionStatus | null {
  if (
    recipe.inputs.some(({ commodity, amount }) => {
      const store = config.stores.find((x) => x.commodity === commodity);
      const held =
        store?.role === 'output' ? reservedAt(s, state.id, commodity) : 0;
      return storeOf(state, commodity).amount - held < amount - EPSILON;
    })
  )
    return 'shortage';
  const full = recipe.outputs.some((o) => {
    const cap = config.stores.find((x) => x.commodity === o.commodity)!;
    return (
      storeOf(state, o.commodity).amount + o.amount > cap.capacity + EPSILON
    );
  });
  return full ? 'full' : null;
}

export function startBatch(
  state: IndustryState,
  recipe: RecipeConfig,
  r: RecipeState,
) {
  for (const i of recipe.inputs) {
    const store = storeOf(state, i.commodity);
    transfer(store, -i.amount);
    store.consumed += i.amount;
  }
  r.running = true;
  r.elapsed = 0;
  r.status = 'active';
}

export function finishBatch(
  state: IndustryState,
  recipe: RecipeConfig,
  r: RecipeState,
) {
  for (const o of recipe.outputs) {
    const store = storeOf(state, o.commodity);
    transfer(store, o.amount);
    store.produced += o.amount;
  }
  r.running = false;
  r.elapsed = 0;
}

function tickRecipe(
  s: GameState,
  config: IndustryConfig,
  state: IndustryState,
  recipe: RecipeConfig,
  r: RecipeState,
  open: boolean,
  dt: number,
) {
  if (!open) {
    r.status = r.running ? 'interrupted' : 'closed';
    return;
  }
  if (!r.running) {
    const reason = blocked(s, state, recipe, config);
    if (reason) {
      r.status = reason;
      return;
    }
    startBatch(state, recipe, r);
  }
  r.status = 'active';
  r.elapsed = Math.min(recipe.duration, r.elapsed + dt);
  if (r.elapsed >= recipe.duration - EPSILON) finishBatch(state, recipe, r);
}

export function tickProduction(s: GameState, dt: number) {
  for (const state of s.economy.industries) {
    const config = industry(state.id, s);
    const open = openAt(config.hours, s.time);
    config.recipes.forEach((recipe, i) =>
      tickRecipe(s, config, state, recipe, state.recipes[i], open, dt),
    );
  }
}

export const productionLabels: Record<ProductionStatus, string> = {
  active: 'Produktion aktiv',
  closed: 'Außerhalb der Arbeitszeit',
  shortage: 'Rohstoffmangel',
  full: 'Ausgangslager voll',
  interrupted: 'Produktion unterbrochen (Arbeitszeit endet)',
};
