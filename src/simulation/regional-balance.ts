import type { Commodity, GameState, IndustryState } from '../shared/types';
import type { IndustryConfig } from './industry-config';
import { HOUR } from '../levels/industry-kit';
import { activeIndustries } from './industries';

type Amounts = { demand: number; supply: number; stock: number };
type Ledger = Map<Commodity, Amounts>;

function row(ledger: Ledger, commodity: Commodity) {
  let line = ledger.get(commodity);
  if (!line) {
    line = { demand: 0, supply: 0, stock: 0 };
    ledger.set(commodity, line);
  }
  return line;
}

function account(
  ledger: Ledger,
  sites: IndustryConfig[],
  industries: IndustryState[],
) {
  for (const site of sites) {
    const state = industries.find((x) => x.id === site.id)!;
    const seconds = site.hours.reduce((n, [a, b]) => n + (b - a) * HOUR, 0);
    for (const recipe of site.recipes) {
      const cycles = seconds / recipe.duration;
      for (const input of recipe.inputs)
        row(ledger, input.commodity).demand += input.amount * cycles;
      for (const output of recipe.outputs)
        row(ledger, output.commodity).supply += output.amount * cycles;
    }
    for (const store of state.stores)
      row(ledger, store.commodity).stock += store.amount;
  }
}

function tonnes(value: number) {
  return Math.round(value * 1e6) / 1e6;
}

export function regionalBalance(state: GameState) {
  const port = state.linked?.freightRun?.port;
  if (!state.region && (!port || state.levelId !== 'falkenried')) return [];
  const ledger: Ledger = new Map();
  account(ledger, activeIndustries(state), state.economy.industries);
  if (port) account(ledger, port.sites, port.economy.industries);
  return [...ledger]
    .map(([commodity, { supply, demand, stock }]) => ({
      commodity,
      demand: tonnes(demand),
      supply: tonnes(supply),
      stock: tonnes(stock),
      imports: Math.max(0, tonnes(demand - supply)),
      surplus: Math.max(0, tonnes(supply - demand)),
    }))
    .filter((x) => x.demand || x.supply || x.stock)
    .sort((a, b) => b.imports - a.imports || b.surplus - a.surplus);
}
