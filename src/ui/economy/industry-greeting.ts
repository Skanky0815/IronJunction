import { HARBOUR_PEOPLE } from '../../shared/characters';
import type { GameState, IndustryId } from '../../shared/types';
import type { CharacterId } from '../../shared/characters';
import type { Dialect } from '../../shared/voice-lines';
import { hoursLabel, industry, openAt } from '../../simulation/industries';
import { industryState, storeState } from '../../simulation/economy-state';
import { readyForPickup } from './economy-view';
import { finished } from '../../simulation/economy-transport';
import type { GreetingCase } from './greeting-texts';
import { GREETINGS, OPENERS } from './greeting-texts';

const PEOPLE: Partial<Record<IndustryId, CharacterId>> = {
  ...HARBOUR_PEOPLE,
  kwCoal: 'fritz-kroll',
  kwRamp: 'ida-lenz',
  kwLogs: 'hannes-brink',
  saw: 'willi-boettcher',
  mine: 'emil-kroll',
  goodsShed: 'paul-ebert',
  bw: 'maenne-schulze',
  lindenau: 'friedrich-lehmann',
  westhafen: 'gustav-martens',
};

export const industryPerson = (id: IndustryId) => PEOPLE[id];

function stockCase(s: GameState, id: IndustryId): GreetingCase | null {
  const config = industry(id);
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

function harbourCase(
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
  if (id === 'g4') return supplied(s, id) ? 'supply' : 'ok';
  if (jobs.some((o) => o.phase === 'pending')) return 'supply';
  if (stockCase(s, id) === 'full') return 'full';
  return 'ok';
}

function greetingCase(
  s: GameState,
  id: IndustryId,
  ready: number,
): GreetingCase {
  if (!ready && !openAt(industry(id).loading, s.time)) return 'closed';
  if (Object.hasOwn(HARBOUR_PEOPLE, id)) return harbourCase(s, id, ready);
  if (id === 'kwCoal') {
    const order = s.orders.find((o) => o.site === 'kwCoal');
    if (order?.phase === 'pending' && order.parkedAt !== undefined)
      return 'parked';
    return order?.phase === 'working'
      ? 'coalWork'
      : supplied(s, id)
        ? 'coalIncoming'
        : 'coalDone';
  }
  if (id === 'kwRamp' || id === 'kwLogs') {
    const orders = s.orders.filter((o) => o.from === id || o.to === id);
    if (orders.some((o) => o.phase === 'working')) return 'working';
    if (orders.some((o) => o.phase === 'pending' && o.parkedAt !== undefined))
      return 'parked';
    if (ready) return 'ready';
    if (id === 'kwLogs') return orders.length ? 'ok' : 'supply';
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
  const person = industryPerson(id);
  const table = person && GREETINGS[person];
  if (!person || !table) return null;
  const ready = readyForPickup(s, id).length;
  const pair = table[greetingCase(s, id, ready)] ?? table.ok!;
  const hour = Math.floor((s.time % 86400) / 3600);
  const opener = OPENERS[person]?.(hour);
  const index = dialect === 'standard' ? 0 : 1;
  const text = fill(pair[index], ready).replace(
    '{hours}',
    hoursLabel(industry(id).loading),
  );
  return { person, text: opener ? `${opener[index]} ${text}` : text };
}
