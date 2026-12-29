import type {
  Commodity,
  GameState,
  IndustryId,
  TransportOrder,
  Vehicle,
} from '../shared/types';
import {
  idleWagon,
  scriptedWagonAssignment,
  unassigned,
  wagonAllowed,
} from './economy-assign';
import { addDemand } from './economy-demand';
import { EPSILON, routeAllowed, stock } from './economy-state';
import { createTransport, finished } from './economy-transport';
import {
  activeIndustries,
  industrySite,
  type IndustryConfig,
} from './industries';
import { freightPlan, localDelivery } from './level-freight';
import { bindWagon } from './wagon-assignment';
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
      routeAllowed(from, i.id, s) &&
      (i.external || localDelivery(s, i.id)) &&
      i.stores.some((x) => x.role === 'input' && x.commodity === commodity),
  );
}

function selectable(s: GameState, v: Vehicle) {
  const c = s.consists.find((x) => x.vehicleIds.includes(v.id));
  return (
    freightPlan(s).demand === 'stock' &&
    !scriptedWagonAssignment(s) &&
    !v.orderId &&
    idleWagon(s, v, c)
  );
}

export function loadingSources(s: GameState, v: Vehicle): LoadingSource[] {
  if (!selectable(s, v)) return [];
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

export function assignWagonSource(
  s: GameState,
  command: Route & { vehicleId: string },
) {
  const wagon = s.vehicles[command.vehicleId];
  const source =
    wagon && loadingSources(s, wagon).find((r) => sameRoute(r, command));
  if (!source)
    throw Error('Der Wagen kann an dieser Ladestelle nicht beladen werden.');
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
