import { operation } from '../levels/regions/operation';
import type {
  Commodity,
  GameState,
  IndustryId,
  TransportOrder,
  Vehicle,
} from '../shared/types';
import { idleWagon, unassigned, wagonAllowed } from './economy-assign';
import { addDemand } from './economy-demand';
import { EPSILON, routeAllowed, stock } from './economy-state';
import { createTransport, finished } from './economy-transport';
import {
  activeIndustries,
  industrySite,
  type IndustryConfig,
} from './industries';
import { freightPlan, localDelivery } from './level-freight';
import {
  assignTransportWagon,
  bindWagon,
  canAssignTransport,
  capacityFor,
} from './wagon-assignment';
import { plannedFor } from './wagon-fill';
import { cargoSpec } from './wagon-classes';

type Route = { from: IndustryId; to: IndustryId; commodity: Commodity };
export type LoadingSource = Route & { amount: number; stock: number };

function loadable(s: GameState, i: IndustryConfig, commodity: Commodity) {
  const site = industrySite(i.id, commodity, s);
  return (
    !i.external &&
    !!site &&
    !!s.network.edges[site] &&
    (!i.loadingFacility || i.loadingFacility.operations.includes('load'))
  );
}

function recipients(s: GameState, from: IndustryId, commodity: Commodity) {
  return activeIndustries(s).filter(
    (i) =>
      routeAllowed(from, i.id, s, commodity) &&
      (i.external || localDelivery(s, i.id)) &&
      i.stores.some((x) => x.role === 'input' && x.commodity === commodity),
  );
}

function manifestSources(s: GameState, v: Vehicle): LoadingSource[] {
  const c = s.consists.find((x) => x.vehicleIds.includes(v.id));
  return s.economy.transports.flatMap((t) => {
    if (!canAssignTransport(s, t)) return [];
    const amount = capacityFor(s, t, v, c);
    if (amount <= EPSILON) return [];
    const { from, to, commodity } = t;
    return [{ from, to, commodity, amount, stock: stock(s, from, commodity) }];
  });
}

export function loadingSources(s: GameState, v: Vehicle): LoadingSource[] {
  if (freightPlan(s).demand === 'manifest') return manifestSources(s, v);
  const c = s.consists.find((x) => x.vehicleIds.includes(v.id));
  if (!idleWagon(s, v, c)) return [];
  return activeIndustries(s).flatMap((i) =>
    i.stores.flatMap(({ role, commodity }) => {
      const limit = cargoSpec(v.model, commodity)?.amount ?? 0;
      const amount = Math.min(limit, v.capacity);
      if (role !== 'output' || amount <= EPSILON || !loadable(s, i, commodity))
        return [];
      return recipients(s, i.id, commodity)
        .map((to) => ({ from: i.id, to: to.id, commodity }))
        .filter((r) => wagonAllowed(s, r, v))
        .map((r) => ({ ...r, amount, stock: stock(s, i.id, commodity) }));
    }),
  );
}

const sameRoute = (a: Route, b: Route) =>
  a.from === b.from && a.to === b.to && a.commodity === b.commodity;

function openTransport(s: GameState, r: Route): TransportOrder | undefined {
  return s.economy.transports.find(
    (t) =>
      sameRoute(t, r) &&
      !t.cancelled &&
      !finished(t) &&
      (unassigned(t) > EPSILON || plannedFor(s, t) > EPSILON),
  );
}

function receiver(s: GameState, { to, commodity }: Route) {
  const link = operation(s)?.freightLink;
  return link?.via === to ? (link.receivers[commodity] ?? to) : to;
}
export function assignWagonSource(
  s: GameState,
  command: Route & { vehicleId: string },
) {
  const wagon = s.vehicles[command.vehicleId];
  const to = receiver(s, command);
  const source =
    wagon &&
    loadingSources(s, wagon).find((r) => sameRoute(r, { ...command, to }));
  if (!source)
    throw Error('Der Wagen kann an dieser Ladestelle nicht beladen werden.');
  if (freightPlan(s).demand === 'manifest') {
    const t = s.economy.transports.find(
      (t) => sameRoute(t, source) && canAssignTransport(s, t),
    )!;
    return assignTransportWagon(s, t.id, wagon.id, source.amount);
  }
  const transport =
    openTransport(s, source) ??
    createTransport(
      s,
      addDemand(s, source.from, source.commodity, 'dispatch', source.amount),
      source.to,
      0,
    );
  bindWagon(s, wagon, transport, source.amount);
}
