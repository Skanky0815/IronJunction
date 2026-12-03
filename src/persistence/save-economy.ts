import type {
  CargoDemand,
  Commodity,
  GameState,
  IndustryState,
  TransportOrder,
} from '../shared/types';
import {
  COMMODITIES,
  INDUSTRIES,
  industry,
  storeConfig,
} from '../simulation/industries';
import {
  EPSILON,
  inboundTo,
  reservedAt,
  routeAllowed,
} from '../simulation/economy-state';
import { PLAN_INTERVAL } from '../simulation/economy';
import { finished } from '../simulation/economy-transport';
import type { SaveContext } from './save-shape';

const STATUSES = ['active', 'closed', 'shortage', 'full', 'interrupted'];
const TOLERANCE = 1e-6;

function invalidIndustry(state: IndustryState, i: number) {
  const config = INDUSTRIES[i];
  return (
    !config ||
    state.id !== config.id ||
    state.stores.length !== config.stores.length ||
    state.recipes.length !== config.recipes.length
  );
}

function validateStores(state: IndustryState) {
  const config = industry(state.id);
  state.stores.forEach((x, i) => {
    const c = config.stores[i];
    if (
      x.commodity !== c.commodity ||
      x.amount < 0 ||
      x.amount > c.capacity + TOLERANCE ||
      x.produced < 0 ||
      x.consumed < 0
    )
      throw Error('Ungültiger Lagerbestand.');
  });
}

function validateRecipes(state: IndustryState) {
  const config = industry(state.id);
  state.recipes.forEach((r, i) => {
    if (
      typeof r.running !== 'boolean' ||
      !STATUSES.includes(r.status) ||
      r.elapsed < 0 ||
      r.elapsed > config.recipes[i].duration ||
      (!r.running && r.elapsed !== 0)
    )
      throw Error('Ungültiger Produktionszustand.');
  });
}

function validateIndustries(s: GameState) {
  const list = s.economy.industries;
  if (list.length !== INDUSTRIES.length || list.some(invalidIndustry))
    throw Error('Unbekannte Betriebe im Spielstand.');
  for (const state of list) {
    validateStores(state);
    validateRecipes(state);
  }
}

function ledger(s: GameState, commodity: Commodity) {
  const stores = s.economy.industries
    .flatMap((i) => i.stores)
    .filter((x) => x.commodity === commodity)
    .reduce((sum, x) => sum + x.amount - x.produced + x.consumed, 0);
  const wagons = s.orders
    .filter((o) => o.commodity === commodity)
    .reduce((sum, o) => sum + s.vehicles[o.vehicleId].load, 0);
  return stores + wagons;
}

function validateLedger(s: GameState, base: GameState) {
  for (const c of COMMODITIES)
    if (Math.abs(ledger(s, c) - ledger(base, c)) > TOLERANCE)
      throw Error(`Warenbilanz für ${c} stimmt nicht.`);
}

function idNumber(id: string, prefix: string) {
  return id.startsWith(prefix) ? Number(id.slice(prefix.length)) : NaN;
}

function validateIds(s: GameState) {
  const ids = [
    ...s.economy.demands.map((d) => idNumber(d.id, 'B')),
    ...s.economy.transports.map((t) => idNumber(t.id, 'T')),
    ...s.orders.map((o) => idNumber(o.id, 'W')),
  ];
  if (
    !Number.isInteger(s.economy.nextId) ||
    new Set(ids).size !== ids.length ||
    ids.some((n) => !Number.isInteger(n) || n < 1 || n >= s.economy.nextId)
  )
    throw Error('Ungültige Auftragsnummern.');
}

function invalidDemand(s: GameState, d: CargoDemand) {
  const config = INDUSTRIES.find((i) => i.id === d.industryId);
  const store = config && storeConfig(config.id, d.commodity);
  const role = d.kind === 'receive' ? 'input' : 'output';
  return (
    !store ||
    store.role !== role ||
    !(d.amount > 0) ||
    d.createdAt > s.time ||
    !['open', 'fulfilled', 'cancelled'].includes(d.status) ||
    (d.status === 'open') !== (d.closedAt === null)
  );
}

function invalidRoute(t: TransportOrder) {
  const known = (id: string) => INDUSTRIES.some((i) => i.id === id);
  return (
    !known(t.from) ||
    !known(t.to) ||
    !routeAllowed(t.from, t.to) ||
    storeConfig(t.from, t.commodity)?.role !== 'output' ||
    storeConfig(t.to, t.commodity)?.role !== 'input'
  );
}

function invalidQuantities(t: TransportOrder) {
  return (
    t.amount < 0 ||
    t.assigned < -TOLERANCE ||
    t.assigned > t.amount + TOLERANCE ||
    t.loaded < -TOLERANCE ||
    t.loaded > t.assigned + TOLERANCE ||
    t.delivered < -TOLERANCE ||
    t.delivered > t.loaded + TOLERANCE ||
    (t.cancelled && Math.abs(t.amount - t.assigned) > TOLERANCE) ||
    (t.closedAt === null) === finished(t)
  );
}

function validateTransport(s: GameState, t: TransportOrder) {
  if (!s.economy.demands.some((d) => d.id === t.demandId))
    throw Error('Transportauftrag ohne Warenbedarf.');
  if (invalidRoute(t) || invalidQuantities(t) || t.createdAt > s.time)
    throw Error('Ungültiger Transportauftrag.');
  const assigned = s.orders
    .filter((o) => o.transportId === t.id)
    .reduce((sum, o) => sum + o.amount, 0);
  if (assigned > t.assigned + TOLERANCE)
    throw Error('Wagenzuordnung widerspricht Transportauftrag.');
}

function validateReservations(s: GameState) {
  for (const config of INDUSTRIES)
    for (const x of config.stores) {
      const amount = s.economy.industries
        .find((i) => i.id === config.id)!
        .stores.find((y) => y.commodity === x.commodity)!.amount;
      if (
        reservedAt(s, config.id, x.commodity) > amount + TOLERANCE ||
        amount + inboundTo(s, config.id, x.commodity) > x.capacity + EPSILON
      )
        throw Error('Reservierungen übersteigen Bestand oder Lager.');
    }
}

export function validateEconomy({ s, base }: SaveContext) {
  const e = s.economy;
  if (!Number.isFinite(e.planAt) || e.planAt > s.time + PLAN_INTERVAL)
    throw Error('Ungültige Warenplanung.');
  validateIndustries(s);
  validateIds(s);
  if (e.demands.some((d) => invalidDemand(s, d)))
    throw Error('Ungültiger Warenbedarf.');
  for (const t of e.transports) validateTransport(s, t);
  validateReservations(s);
  validateLedger(s, base);
}
