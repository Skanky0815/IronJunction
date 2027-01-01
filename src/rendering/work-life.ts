import { carriage } from './town-carriage';
import { platformExample } from './platform-life';
import { coalDealer } from './coal-dealer-life';
import { skids, crosscut, logDispatch } from './timber-yard-life';
import { grainRun, potatoRun, yardBags } from './sack-run';
import { shedCart, rampCart } from './parcel-stacking';
import { dispatchSites } from './dispatch-sites';
import { bricks, street } from './ramp-life';
import { mail, shed } from './shed-life';
import { coalYard } from './coal-yard-life';
import { yard } from './forwarding-life';
import { docks, farmSort } from './harbour-life';
import {
  BOARD_CENTER,
  BOARD_PERIOD,
  boardLife,
  boardRest,
} from './mill-boards';
import {
  GRAVEL_CENTER,
  GRAVEL_PERIOD,
  gravelLife,
  gravelRest,
} from './gravel-life';
import { quarryBuilding } from './quarry-placement';
import { stockLevel } from './stock-levels';
import type { StockDisplay } from '../levels/stock-displays';
import { networkLevel } from '../levels/catalog';
import type { GameState, Network } from '../shared/types';
import {
  objectSite,
  resolveLocation,
  type BuildingSite,
} from './object-placement';
import {
  point,
  transform,
  type PlacedPart,
  type Vec3,
} from './modular/assembly';
import { MILL_PERIOD, MILL_SAW, millLife, millRest } from './mill-life';
import { FISH_PERIOD, FISH_TABLE, fishLife, fishRest } from './fish-life';

type Cycle = {
  key: string;
  radius: number;
  center: Vec3;
  period: number;
  moving: (time: number, level: number) => PlacedPart[];
  idle: (level?: number) => PlacedPart[];
};
const mill: Cycle = {
  key: 'saegewerk',
  radius: 9,
  center: MILL_SAW,
  period: MILL_PERIOD,
  moving: millLife,
  idle: millRest,
};
const fish: Cycle = {
  key: 'fisch',
  radius: 8,
  center: FISH_TABLE,
  period: FISH_PERIOD,
  moving: fishLife,
  idle: fishRest,
};
const boards: Cycle = {
  key: 'bretter',
  radius: 19,
  center: BOARD_CENTER,
  period: BOARD_PERIOD,
  moving: boardLife,
  idle: boardRest,
};
const gravel: Cycle = {
  key: 'schotter',
  radius: 13,
  center: GRAVEL_CENTER,
  period: GRAVEL_PERIOD,
  moving: gravelLife,
  idle: gravelRest,
};
export type Workplace = Cycle & {
  loadingEdge?: string;
  loadingGoods?: string;
  site: string;
  recipe: number;
  capacity: number;
  bulk?: 'Kohle' | 'Schotter';
  anchor: BuildingSite;
  focus: Vec3;
};
const docksById: Record<string, Cycle> = {
  fish,
  ...docks,
  coalYard,
  yard,
  yardBags,
};
function workConfig(n: Network, display: StockDisplay) {
  if (display.model === 'mill')
    return {
      cycles: [mill, boards],
      source: display.sources[1],
      anchor: objectSite(n, 'sawmill', display.building),
    };
  if (display.model === 'gravel')
    return {
      cycles: [gravel],
      source: display.sources[0],
      anchor: quarryBuilding(n, display.building),
    };
  if (display.model === 'piles' && docksById[display.id])
    return {
      cycles:
        display.id === 'food'
          ? [docks.food, potatoRun]
          : [docksById[display.id]],
      source: display.sources[0],
      anchor: resolveLocation(n, { origin: display.origin, x: 0, y: 0 }),
    };
  return null;
}

function bulkGoods(display: StockDisplay): Workplace['bulk'] {
  if (display.id === 'coalYard') return 'Kohle';
  if (display.model === 'gravel') return 'Schotter';
}
export function workplaces(n: Network) {
  const level = networkLevel(n);
  const result = dispatchSites(n);
  if (!level) return result;
  for (const display of level.stockDisplays) {
    const config = workConfig(n, display);
    if (!config) continue;
    const { cycles, anchor, source } = config;
    const site = level.sites.find((i) => i.id === source.site);
    if (!site || !anchor) continue;
    const recipe = site.recipes.findIndex((r) =>
      site.report === 'receiving'
        ? r.inputs.some((i) => source.goods.includes(i.commodity))
        : r.outputs.some((o) => source.goods.includes(o.commodity)),
    );
    if (recipe < 0) continue;
    const bulk = bulkGoods(display);
    const capacity =
      site.stores.find((s) => s.commodity === bulk)?.capacity ?? 0;
    const binding = { site: source.site, recipe, capacity, bulk, anchor };
    for (const cycle of cycles)
      result.push({
        ...cycle,
        ...binding,
        focus: transform(cycle.center, anchor, anchor.angle),
      });
  }
  return result;
}

export function workStatus(s: GameState, place: Workplace) {
  if (place.loadingEdge)
    return s.orders.some(
      (o) =>
        o.site === place.loadingEdge &&
        o.from === place.site &&
        o.commodity === place.loadingGoods &&
        o.operation === 'load' &&
        o.phase === 'working' &&
        !o.held,
    )
      ? 'active'
      : 'closed';
  for (const site of s.economy.industries)
    if (site.id === place.site)
      return site.recipes[place.recipe]?.status ?? 'closed';
  return 'closed';
}
export function workStock(s: GameState, place: Workplace) {
  if (!place.capacity) return 0;
  for (const site of s.economy.industries) {
    if (site.id !== place.site) continue;
    for (const store of site.stores)
      if (store.commodity === place.bulk)
        return stockLevel(store.amount, place.capacity);
  }
  return 0;
}
export const workRate = 16;
export function workFrame(
  place: Workplace,
  active: boolean,
  time: number,
  scale: number,
  reduced: boolean,
) {
  if (!active || reduced || scale < 7) return -1;
  return Math.floor((time % place.period) * workRate);
}

export function cycleFrames(
  place: Cycle & { focus: Vec3; anchor: { angle: number } },
) {
  const frames = new Map<number, PlacedPart[]>();
  const offset = point(-place.center.x, -place.center.y);
  const base = point(0, 0, place.focus.z);
  let stock = -1;
  return (index: number, level = 2) => {
    if (level !== stock) {
      frames.clear();
      stock = level;
    }
    let parts = frames.get(index);
    if (!parts) {
      const local =
        index < 0 ? place.idle(level) : place.moving(index / workRate, level);
      parts = local.map((p) => ({
        ...p,
        position: transform(
          transform(p.position, offset, 0),
          base,
          place.anchor.angle,
        ),
        angle: p.angle + place.anchor.angle,
      }));
      frames.set(index, parts);
    }
    return parts;
  };
}

export const workExamples = {
  carriage,
  platformMail: platformExample('mail'),
  platformBags: platformExample('luggage'),
  platformGuest: platformExample('traveller'),
  crosscut,
  skids,
  coalDealer,
  logDispatch,
  grainRun,
  potatoRun,
  yardBags,
  farmSort,
  shed,
  mail,
  bricks,
  street,
  shedCart,
  rampCart,
  mill,
  fish,
  boards,
  gravel,
  ...docks,
  coalYard,
  yard,
};
export function workExample(kind: string, angle: number) {
  const cycle = workExamples[kind as keyof typeof workExamples] ?? mill;
  const time = cycle.period === BOARD_PERIOD ? 14 : 2;
  return cycleFrames({ ...cycle, focus: point(), anchor: { angle } })(
    time * workRate,
  );
}
