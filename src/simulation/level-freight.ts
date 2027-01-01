import { routesTo, stopPartners } from '../levels/regions/routes';
import { operatingRegion, isDistributor } from '../levels/regions';

import { branchAt } from './branch-station';
import { neighbourPortal } from './neighbour-connection';
import type { FreightOrigin } from './freight-direction';
import { stateLevel } from '../levels/catalog';
import type {
  GameState,
  ThroughServiceId,
  Commodity,
  IndustryId,
  LoadingSite,
} from '../shared/types';

export type Shipment = {
  site: IndustryId;
  neighbour: IndustryId;
  commodity: Commodity;
} & ({ wagons: string[] } | { amount: number });
export type ExpressPlan = {
  service: ThroughServiceId;
  direction: 'westbound' | 'eastbound';
  source: IndustryId;
  destination: IndustryId;
  amount: number;
  probability: number;
  maxLength: number;
  wagon: { id: string; model: string; number: string; owner: string };
};
export type FreightPlan = {
  express?: ExpressPlan;
  clearance?: number;
  initial: Shipment[];
  demand: 'stock' | 'manifest';
  assignment: 'manual' | 'automatic' | 'both';
  interval: number;
  local: IndustryId[];
  parked: boolean;
  startProduction: boolean;
  handover?: FreightOrigin;
  pickup?: FreightOrigin;
  collectionHint?: string;
  deliveryClearance?: Partial<Record<LoadingSite, number>>;
  placement?: Partial<Record<LoadingSite, string>>;
  shortage?: Partial<Record<Commodity, string>>;
  report: LoadingSite[];
};
const empty: FreightPlan = {
  initial: [],
  demand: 'stock',
  assignment: 'manual',
  interval: 60,
  local: [],
  parked: false,
  startProduction: false,
  report: [],
};
export function freightPlan(s: GameState) {
  const plan = stateLevel(s)?.freight ?? empty;
  return plan.pickup && plan.pickup === s.linked?.partner
    ? { ...plan, pickup: undefined }
    : plan;
}
export function localDelivery(s: GameState, to: IndustryId) {
  return freightPlan(s).local.includes(to);
}

export function handover(s: GameState) {
  const id = freightPlan(s).handover;
  if (!id)
    throw Error('Für diesen Bahnhof ist keine Übergabe auf Abruf vorgesehen.');
  return id;
}
export function freightNeighbours(s: GameState) {
  const plan = freightPlan(s);
  const level = stateLevel(s);
  if (!level?.stock.transfer) return [];
  const ids =
    s.region && level.regional?.transferStop
      ? stopPartners(operatingRegion(s).distribution, level.id)
      : plan.handover
        ? [plan.pickup, plan.handover]
        : [];
  const partners = [...level.sites, ...(level.partners ?? [])];
  return [...new Set(ids)].filter(
    (id): id is FreightOrigin =>
      !!id &&
      partners.some((site) => site.external && site.id === id) &&
      !!neighbourPortal(s.network, id, 'inbound') &&
      !!neighbourPortal(s.network, id, 'outbound'),
  );
}
export function forwarded(
  s: GameState,
  neighbour: string,
  destination: string | null,
) {
  if (isDistributor(s) && destination)
    return routesTo(operatingRegion(s).distribution, destination).some(
      (p) => p[0] === neighbour,
    );
  const plan = freightPlan(s);
  return (
    neighbour === destination ||
    (neighbour === plan.handover &&
      (destination === plan.pickup ||
        (destination !== null && branchAt(s, destination))))
  );
}

export { exchange } from '../levels/network/exchange';
