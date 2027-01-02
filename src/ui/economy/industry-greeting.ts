import { unassigned } from '../../simulation/economy-assign';
import type { GameState, IndustryId } from '../../shared/types';
import type { Dialect } from '../../shared/voice-lines';
import { hoursLabel, industry, openAt } from '../../simulation/industries';
import { industryState, storeState } from '../../simulation/economy-state';
import { readyForPickup } from './economy-view';
import { finished } from '../../simulation/economy-transport';
import type { GreetingCase } from './greeting-texts';
import { stateLevel } from '../../levels/catalog';

export function industryPerson(id: IndustryId, s: GameState) {
  return industry(id, s)?.contact;
}

function stockCase(s: GameState, id: IndustryId): GreetingCase | null {
  const config = industry(id, s);
  const status = industryState(s, id).recipes[0]?.status;
  if (status === 'shortage' || status === 'full') return status;
  if (status === 'closed' || status === 'interrupted') return 'quiet';
  const store = config.stores[0];
  const amount = store && storeState(s, id, store.commodity)?.amount;
  if (!store || amount === undefined || config.recipes.length) return null;
  if (amount < store.minimum) return 'shortage';
  return amount > store.capacity * 0.95 ? 'full' : null;
}

const supplied = (s: GameState, id: IndustryId) =>
  s.economy.transports.some((t) => t.to === id && !finished(t));

const anyShortage = (s: GameState, id: IndustryId) =>
  industryState(s, id).recipes.some((r) => r.status === 'shortage');

function loadingCase(
  s: GameState,
  id: IndustryId,
  ready: number,
): GreetingCase {
  const jobs = s.orders.filter((o) =>
    o.operation === 'load' ? o.from === id : o.to === id,
  );
  if (ready) return 'ready';
  if (jobs.some((o) => o.phase === 'working')) return 'working';
  if (jobs.some((o) => o.phase === 'pending' && o.parkedAt !== undefined))
    return 'parked';
  if (industry(id, s).report === 'receiving')
    return supplied(s, id) ? 'supply' : 'ok';
  if (jobs.some((o) => o.phase === 'pending')) return 'supply';
  if (s.economy.transports.some((t) => t.from === id && unassigned(t) > 0))
    return 'supply';
  if (stockCase(s, id) === 'full') return 'full';
  if (anyShortage(s, id)) return supplied(s, id) ? 'supply' : 'shortage';
  return 'ok';
}

function greetingCase(
  s: GameState,
  id: IndustryId,
  ready: number,
): GreetingCase {
  if (!ready && !openAt(industry(id, s).loading, s.time)) return 'closed';
  const mode = industry(id, s).report;
  if (mode === 'loading' || mode === 'receiving')
    return loadingCase(s, id, ready);
  if (mode === 'coal') return coalCase(s, id);
  if (mode === 'ramp' || mode === 'logs') {
    const orders = s.orders.filter((o) => o.from === id || o.to === id);
    if (orders.some((o) => o.phase === 'working')) return 'working';
    if (orders.some((o) => o.phase === 'pending' && o.parkedAt !== undefined))
      return 'parked';
    if (ready) return 'ready';
    if (mode === 'logs') return orders.length ? 'ok' : 'supply';
    return supplied(s, id) ? 'supply' : 'ok';
  }
  if (ready) return 'ready';
  const stock = stockCase(s, id) ?? 'ok';
  return stock === 'shortage' && supplied(s, id) ? 'supply' : stock;
}

function fill(text: string, n: number) {
  const one = n === 1;
  return text
    .replace('{n}', `${n} Wagen`)
    .replace('{stehen}', one ? 'steht' : 'stehen')
    .replace('{sind}', one ? 'ist' : 'sind')
    .replace('{koenn}', one ? 'Kann' : 'Könn');
}

export function industryGreeting(
  s: GameState,
  id: IndustryId,
  dialect: Dialect,
) {
  const person = industryPerson(id, s);
  const table = person && stateLevel(s)?.voices.greetings[person];
  if (!person || !table) return null;
  const ready = readyForPickup(s, id).length;
  const pair = table[greetingCase(s, id, ready)] ?? table.ok;
  if (!pair) return null;
  const hour = Math.floor((s.time % 86400) / 3600);
  const opener = table.openers?.findLast((o) => o.from <= hour)?.words;
  const index = dialect === 'standard' ? 0 : 1;
  const text = fill(pair[index], ready)
    .replace('{station}', industry(id, s).name)
    .replace('{hours}', hoursLabel(industry(id, s).loading));
  return { person, text: opener ? `${opener[index]} ${text}` : text };
}

function coalCase(s: GameState, id: IndustryId): GreetingCase {
  const order = s.orders.find((o) => o.site === industry(id, s).siding);
  if (order?.phase === 'pending' && order.parkedAt !== undefined)
    return 'parked';
  return order?.phase === 'working'
    ? 'coalWork'
    : supplied(s, id)
      ? 'coalIncoming'
      : 'coalDone';
}
