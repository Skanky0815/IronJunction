import type { Commodity } from '../../shared/types';
import { accepts } from '../../shared/needs';
import { networkOf } from './base-network';
import { wagonCarries, wagonCount, wagonFor, type WagonOption } from './goods';
import {
  portOf,
  rounded,
  siteStatus,
  type Direction,
  type Draft,
  type Flow,
  type PlanNetwork,
  type Port,
  type PortRef,
  type Site,
  type Step,
} from './model';
import { routesBetween, sameRoute } from './routes';

export type FlowResult = {
  flow: Flow;
  from: Site;
  to: Site;
  port: Port;
  commodity: Commodity;
  local: boolean;
  routes: Step[][];
  route: Step[] | null;
  routeLost: boolean;
  assigned: number;
  wagon: WagonOption | null;
  average: number;
  wagons: number;
  backhaul: Commodity[];
  existing: boolean;
};
export type PortBalance = {
  site: Site;
  direction: Direction;
  port: Port;
  assigned: number;
  open: number;
};
export type Analysis = {
  network: PlanNetwork;
  flows: FlowResult[];
  ports: PortBalance[];
};

const OFFERED_ROUTES = 6;

function routing(net: PlanNetwork, flow: Flow, from: Site, to: Site) {
  if (from.station === to.station)
    return { routes: [], route: [], routeLost: false };
  const routes = routesBetween(net, from.station, to.station);
  const wanted = flow.route;
  const chosen = wanted && routes.find((r) => sameRoute(r, wanted));
  const offered = routes.slice(0, OFFERED_ROUTES);
  return {
    routes:
      chosen && !offered.includes(chosen) ? [...offered, chosen] : offered,
    route: chosen ?? routes[0] ?? null,
    routeLost: !!wanted && !chosen,
  };
}

const refKey = (direction: Direction, ref: PortRef) =>
  [direction, ref.site, ref.port].join('\n');

class Remaining {
  private left = new Map<string, number>();
  take(from: [PortRef, Port], to: [PortRef, Port], wanted: number) {
    const source = refKey('outputs', from[0]);
    const target = refKey('inputs', to[0]);
    const supply = this.left.get(source) ?? from[1].amount;
    const demand = this.left.get(target) ?? to[1].amount;
    const amount = rounded(Math.max(0, Math.min(wanted, supply, demand)));
    this.left.set(source, supply - amount);
    this.left.set(target, demand - amount);
    return amount;
  }
}

function flowResult(
  draft: Draft,
  net: PlanNetwork,
  left: Remaining,
  flow: Flow,
): FlowResult[] {
  const from = draft.sites.find((s) => s.id === flow.from.site);
  const to = draft.sites.find((s) => s.id === flow.to.site);
  const port = from && portOf(from, 'outputs', flow.from.port);
  const target = to && portOf(to, 'inputs', flow.to.port);
  if (!from || !to || !port || !target || !accepts(target.id, port.id))
    return [];
  const way = routing(net, flow, from, to);
  const assigned = way.route
    ? left.take([flow.from, port], [flow.to, target], flow.amount)
    : 0;
  const local = from.station === to.station;
  const wagon = wagonFor(draft, port.commodity);
  const average = wagon && !local ? rounded(assigned / wagon.payload) : 0;
  const wagons = wagon && !local ? wagonCount(assigned, wagon.payload) : 0;
  const existing = [from, to].every((s) =>
    ['existing', 'counterpart'].includes(siteStatus(s)),
  );
  const { commodity } = port;
  const size = { local, assigned, wagon, average, wagons };
  const base = { flow, from, to, port, commodity, existing, backhaul: [] };
  return [{ ...base, ...way, ...size }];
}

function withBackhaul(flows: FlowResult[]) {
  return flows.map((f) => {
    const back = flows.filter(
      (o) =>
        f.wagon &&
        o.wagons > 0 &&
        f.wagons > 0 &&
        o.from.station === f.to.station &&
        o.to.station === f.from.station &&
        wagonCarries(f.wagon.key, o.commodity),
    );
    return { ...f, backhaul: [...new Set(back.map((o) => o.commodity))] };
  });
}

function balances(draft: Draft, flows: FlowResult[]): PortBalance[] {
  return draft.sites.flatMap((site) =>
    (['inputs', 'outputs'] as const).flatMap((direction) =>
      site[direction].map((port) => {
        const end = direction === 'inputs' ? 'to' : 'from';
        const assigned = rounded(
          flows
            .filter(
              ({ flow }) =>
                flow[end].site === site.id && flow[end].port === port.id,
            )
            .reduce((sum, f) => sum + f.assigned, 0),
        );
        const open = rounded(Math.max(0, port.amount - assigned));
        return { site, direction, port, assigned, open };
      }),
    ),
  );
}

export function analyse(draft: Draft): Analysis {
  const network = networkOf(draft);
  const left = new Remaining();
  const flows = withBackhaul(
    draft.flows.flatMap((f) => flowResult(draft, network, left, f)),
  );
  return { network, flows, ports: balances(draft, flows) };
}
