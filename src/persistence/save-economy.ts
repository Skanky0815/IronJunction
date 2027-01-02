import { cargoInTransit } from './save-district-visit';
import type {
  CargoDemand,
  Commodity,
  GameState,
  IndustryState,
  IndustryId,
  TransportOrder,
} from '../shared/types';
import { type IndustryConfig } from '../simulation/industries';
import { stateLevel } from '../levels/catalog';
import { fillable } from '../simulation/wagon-fill';
import { freightPlan } from '../simulation/level-freight';
import { reservedAt, routeAllowed, stock } from '../simulation/economy-state';
import { finished, transportLabels } from '../simulation/economy-transport';
import type { SaveContext } from './save-shape';

const STATUSES = ['active', 'closed', 'shortage', 'full', 'interrupted'];
const TOLERANCE = 1e-6;

function invalidIndustry(state: IndustryState, config: IndustryConfig) {
  return (
    !config ||
    state.id !== config.id ||
    state.stores.length !== config.stores.length ||
    state.recipes.length !== config.recipes.length
  );
}

function validateStores(state: IndustryState, config: IndustryConfig) {
  state.stores.forEach((x, i) => {
    const c = config.stores[i];
    if (
      x.commodity !== c.commodity ||
      x.amount < 0 ||
      x.amount > c.capacity + TOLERANCE ||
      x.produced < 0 ||
      (x.sold !== undefined &&
        (!c.tradeOutlet || !Number.isFinite(x.sold) || x.sold < 0)) ||
      x.consumed < 0
    )
      throw Error('Ungültiger Lagerbestand.');
  });
}

function validateRecipes(state: IndustryState, config: IndustryConfig) {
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
  const sites = stateLevel(s)!.sites;
  if (
    list.length !== sites.length ||
    list.some((x, i) => invalidIndustry(x, sites[i]))
  )
    throw Error('Unbekannte Betriebe im Spielstand.');
  for (const [i, state] of list.entries()) {
    validateStores(state, sites[i]);
    validateRecipes(state, sites[i]);
  }
}

function ledger(s: GameState, commodity: Commodity) {
  const stores = s.economy.industries
    .flatMap((i) => i.stores)
    .filter((x) => x.commodity === commodity)
    .reduce(
      (sum, x) => sum + x.amount - x.produced + x.consumed + (x.sold ?? 0),
      0,
    );
  const wagons = s.orders
    .filter((o) => o.commodity === commodity)
    .reduce((sum, o) => sum + s.vehicles[o.vehicleId].load, 0);
  const transit = cargoInTransit(s).reduce(
    (sum, id) =>
      sum + (s.vehicles[id].cargo === commodity ? s.vehicles[id].load : 0),
    0,
  );
  return stores + wagons + transit;
}

function validateLedger(s: GameState, base: GameState) {
  const goods = new Set(
    base.economy.industries.flatMap((i) =>
      i.stores.map((store) => store.commodity),
    ),
  );
  for (const c of goods)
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
  const config = stateLevel(s)!.sites.find((i) => i.id === d.industryId);
  const store = config?.stores.find((x) => x.commodity === d.commodity);
  const role = d.kind === 'receive' ? 'input' : 'output';
  return (
    !['receive', 'dispatch'].includes(d.kind) ||
    !store ||
    store.role !== role ||
    !(d.amount > 0) ||
    d.createdAt > s.time ||
    !['open', 'fulfilled', 'cancelled'].includes(d.status) ||
    (d.status === 'open') !== (d.closedAt === null)
  );
}

type Route = Pick<TransportOrder, 'from' | 'to' | 'commodity'>;

export function permittedRoute(s: GameState, t: Route) {
  const plan = freightPlan(s);
  if (plan.demand === 'manifest')
    return plan.initial.some((item) => {
      const [from, to] =
        'wagons' in item
          ? [item.neighbour, item.site]
          : [item.site, item.neighbour];
      return from === t.from && to === t.to && item.commodity === t.commodity;
    });
  const sites = stateLevel(s)!.sites;
  const store = (id: IndustryId) =>
    sites
      .find((x) => x.id === id)
      ?.stores.find((x) => x.commodity === t.commodity);
  return (
    store(t.from)?.role === 'output' &&
    store(t.to)?.role === 'input' &&
    routeAllowed(t.from, t.to, s, t.commodity)
  );
}

function invalidQuantities(t: TransportOrder) {
  return (
    !Object.hasOwn(transportLabels, t.status) ||
    t.amount < 0 ||
    t.assigned < -TOLERANCE ||
    t.assigned > t.amount + TOLERANCE ||
    t.loaded < -TOLERANCE ||
    t.loaded > t.assigned + TOLERANCE ||
    t.delivered < -TOLERANCE ||
    t.delivered > t.loaded + TOLERANCE ||
    (t.cancelled && Math.abs(t.amount - t.assigned) > TOLERANCE) ||
    (t.awaiting !== undefined && t.awaiting !== true) ||
    (t.closedAt === null) === finished(t)
  );
}

function validateTransport(s: GameState, t: TransportOrder) {
  const demand = s.economy.demands.find((d) => d.id === t.demandId);
  if (
    !demand ||
    demand.commodity !== t.commodity ||
    demand.industryId !== (demand.kind === 'receive' ? t.to : t.from)
  )
    throw Error('Transportauftrag ohne Warenbedarf.');
  if (!permittedRoute(s, t) || invalidQuantities(t) || t.createdAt > s.time)
    throw Error('Ungültiger Transportauftrag.');
  const assigned = s.orders
    .filter((o) => o.transportId === t.id)
    .reduce((sum, o) => sum + o.amount, 0);
  if (assigned > t.assigned + TOLERANCE)
    throw Error('Wagenzuordnung widerspricht Transportauftrag.');
  const awaiting = s.orders.some((o) => o.transportId === t.id && fillable(o));
  if (awaiting !== !!t.awaiting)
    throw Error('Offene Wagenfüllung widerspricht Transportauftrag.');
}

function validateReservations(s: GameState) {
  for (const config of stateLevel(s)!.sites)
    for (const x of config.stores) {
      const amount = stock(s, config.id, x.commodity);
      if (reservedAt(s, config.id, x.commodity) > amount + TOLERANCE)
        throw Error('Reservierungen übersteigen den Bestand.');
    }
}

export function validateEconomy({ s, base }: SaveContext) {
  const e = s.economy;
  if (!Number.isFinite(e.planAt) || e.planAt > s.time + freightPlan(s).interval)
    throw Error('Ungültige Warenplanung.');
  validateIndustries(s);
  validateIds(s);
  if (e.demands.some((d) => invalidDemand(s, d)))
    throw Error('Ungültiger Warenbedarf.');
  for (const t of e.transports) validateTransport(s, t);
  validateReservations(s);
  validateLedger(s, base);
}
