import { HOUR } from '../../../levels/industry-kit';
import { remoteId } from '../../../levels/network/regional-sites';
import { operatingRegion } from '../../../levels/regions';
import { tickProduction } from '../../../simulation/economy-production';
import { industry } from '../../../simulation/industries';
import { SERVICE_END, SERVICE_START } from '../../../simulation/service-day';
import type { Commodity, GameState } from '../../../shared/types';

export type Goods = {
  commodity: Commodity;
  supply: number;
  demand: number;
  amounts: number[];
};

function dailyFlows(s: GameState, ids: string[]) {
  const goods = new Map<Commodity, Goods>();
  for (const key of ids) {
    const site = industry(key, s);
    const open = site.hours.reduce((n, [a, b]) => n + (b - a) * HOUR, 0);
    for (const recipe of site.recipes) {
      for (const field of ['inputs', 'outputs'] as const) {
        for (const { commodity, amount } of recipe[field]) {
          const row = goods.get(commodity) ?? {
            commodity,
            supply: 0,
            demand: 0,
            amounts: [],
          };
          row[field === 'inputs' ? 'demand' : 'supply'] +=
            (amount * open) / recipe.duration;
          goods.set(commodity, row);
        }
      }
    }
  }
  return goods;
}

function accounts(s: GameState, id: string) {
  const town = operatingRegion(s).places[id].economy;
  const ids =
    town.kind === 'town'
      ? [town.profile.id]
      : town.sites.map((site) =>
          id === s.levelId ? site.id : remoteId(town, site.id),
        );
  const goods = dailyFlows(s, ids);
  const stores = s.economy.industries
    .filter((i) => ids.includes(i.id))
    .flatMap((i) => i.stores);
  return {
    id,
    stores,
    goods: [...goods.values()].sort(
      (a, b) => b.supply - a.supply || b.demand - a.demand,
    ),
  };
}

export function production(source: GameState) {
  const s = { ...source, economy: structuredClone(source.economy) };
  const towns = Object.keys(operatingRegion(s).places).map((id) =>
    accounts(s, id),
  );
  const readings = towns.flatMap(({ stores, goods }) =>
    goods.map((row) => ({
      values: row.amounts,
      stores: stores.filter((x) => x.commodity === row.commodity),
    })),
  );
  for (s.time = SERVICE_START; s.time <= SERVICE_END; s.time += HOUR) {
    for (const item of readings)
      item.values.push(item.stores.reduce((n, store) => n + store.amount, 0));
    if (s.time < SERVICE_END) tickProduction(s, HOUR);
  }
  return Object.fromEntries(towns.map((t) => [t.id, t.goods]));
}
export function stockAt(row: Goods, time: number) {
  return row.amounts[Math.floor((time - SERVICE_START) / HOUR)];
}
export const tonnes = (amount: number) =>
  amount.toLocaleString('de-DE', { maximumFractionDigits: 2 }) + ' t';
