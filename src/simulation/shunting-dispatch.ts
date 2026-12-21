import { freightPlan } from './level-freight';
import type {
  CargoOrder,
  Consist,
  GameState,
  ShuntStep,
  ShuntingOrder,
} from '../shared/types';
import { cargoBusy, inZone } from './cargo';
import { stopped } from './engine-guards';
import { automaticConsist } from './freight';
import { industry, siteLabel } from './industries';
import { loadingZone, loadingSections } from './loading-zones';
import { dispatchable, formationTracks, exchangeYard } from './level-shunting';
import { loadingFacility } from './station-loading';
import { sectionName } from './loading-siding';
import { quarrySite } from './quarry-site';
import {
  MAX_SHUNT_STEPS,
  locomotiveConsist,
  planShunting,
  shuntingOrder,
} from './shunting-plan';
import { collect, project, type Candidate } from './shunting-search';
import { consistLength, locate, occupancy } from './track';

type Dispatch = NonNullable<ShuntingOrder['dispatch']>;
type Goal = Dispatch['goal'];
type Proposal = { steps: ShuntStep[]; orderIds: string[] };
const SEARCH_LIMIT = 32;
const MAX_GROUPS = 4;

function compatible(orders: CargoOrder[], goal: Goal) {
  const first = orders[0];
  return orders.every((o) =>
    goal === 'form'
      ? o.phase === 'ready' && o.to === first.to
      : o.phase === 'pending' &&
        o.site === first.site &&
        o.operation === first.operation,
  );
}

function assignments(
  s: GameState,
  train: Consist,
  loco: string,
  goal: Goal,
  fixed?: string[],
) {
  const ids = train.vehicleIds.filter((id) => id !== loco);
  const orders = ids.flatMap(
    (id) => s.orders.find((o) => o.vehicleId === id) ?? [],
  );
  if (orders.length !== ids.length) return null;
  const remaining = orders.filter(
    (o) =>
      !(
        fixed &&
        goal === 'deliver' &&
        loadingFacility(o.site, s)?.handling === 'quarry' &&
        o.phase === 'ready'
      ),
  );
  if (!compatible(remaining, goal)) return null;
  if (orders.some((o) => !dispatchable(s, o, goal))) return null;
  if (fixed && orders.some((o) => !fixed.includes(o.id))) return null;
  return orders;
}

function available(s: GameState, group: Consist) {
  return (
    !group.offstage &&
    !automaticConsist(s, group) &&
    !group.journey &&
    !group.reverseGoal &&
    !group.pullOut &&
    !group.uncoupling &&
    !group.quarry &&
    !group.service &&
    group.speed === 0 &&
    group.target === null &&
    !cargoBusy(s, group) &&
    !s.reservations.some((r) => r.consistId === group.id)
  );
}

function projectedState(s: GameState, train: Consist) {
  const others = s.consists.filter(
    (c) => !c.vehicleIds.some((id) => train.vehicleIds.includes(id)),
  );
  return { ...s, consists: [train, ...others] };
}

function drive(s: GameState, edgeId: string, distance: number): ShuntStep {
  return {
    kind: 'drive',
    edgeId,
    distance,
    label: s.network.edges[edgeId].name,
  };
}

function deliveryPoint(s: GameState, train: Consist, orders: CargoOrder[]) {
  const { site } = orders[0];
  const zone = loadingZone(s.network, site);
  const quarry = loadingFacility(site, s)?.handling === 'quarry';
  const clearance = freightPlan(s).deliveryClearance?.[site] ?? 10;
  const distance = quarry
    ? quarrySite(s.network, site).distance - 10
    : Math.min(
        zone.high - 1,
        s.network.edges[site].geometry.length - clearance,
      );
  const at = project(s, train, { edgeId: site, distance });
  if (
    !at ||
    at.vehicleIds.at(-1) !==
      train.vehicleIds.find((id) => s.vehicles[id].kind === 'locomotive')
  )
    return null;
  const placed = projectedState(s, at);
  if (quarry) {
    if (
      consistLength(s, at) >
      s.network.edges[site].geometry.length -
        quarrySite(s.network, site).distance -
        10
    )
      return null;
  } else if (!orders.every((o) => inZone(placed, o))) return null;
  return drive(s, site, distance);
}

function delivery(
  s: GameState,
  train: Consist,
  orders: CargoOrder[],
): ShuntStep[] | null {
  const sections = loadingSections(orders[0].site, s.network).filter(
    (id) => s.network.edges[id],
  );
  if (sections.length === 1) return sectionDelivery(s, train, orders);
  const at = occupancy(s).find(
    (p) => p.vehicleId === orders[0].vehicleId,
  )?.edgeId;
  if (sections[1] && sections[1] === at) sections.reverse();
  for (const section of sections) {
    const group = orders.map((o) => ({ ...o, site: section }));
    const result = sectionDelivery(s, train, group);
    if (result) return result;
  }
  return null;
}
function sectionDelivery(
  s: GameState,
  train: Consist,
  orders: CargoOrder[],
): ShuntStep[] | null {
  const { site, operation } = orders[0];
  if (!s.network.edges[site]) return null;
  const label = sectionName(siteLabel(site, s), site, s.network);
  const orderIds = orders.map((o) => o.id);
  const cargo = { kind: operation, site, label, orderIds };
  if (
    loadingFacility(site, s)?.handling !== 'quarry' &&
    orders.every((o) => inZone(s, o))
  )
    return [cargo];
  if (
    loadingFacility(site, s)?.handling === 'quarry' &&
    locate(s.network, train.path, train.head).edgeId === site
  )
    return [cargo];
  const point = deliveryPoint(s, train, orders);
  return point ? [point, cargo] : null;
}

function room(s: GameState, train: Consist, edgeId: string, distance: number) {
  const at = project(s, train, { edgeId, distance });
  if (!at) return false;
  const rear = locate(s.network, at.path, at.head - consistLength(s, at));
  return (
    rear.edgeId === edgeId &&
    rear.distance >= 90 &&
    rear.distance <= s.network.edges[edgeId].geometry.length - 90
  );
}

function formationSteps(
  s: GameState,
  train: Consist,
  orders: CargoOrder[],
  edgeId: string,
  distance: number,
): ShuntStep[] {
  const step = drive(s, edgeId, distance);
  step.label += ` · ${industry(orders[0].to, s).name}`;
  if (!exchangeYard(s)) return [step];
  const detach: ShuntStep = {
    kind: 'detach',
    wagonIds: orders.map((o) => o.vehicleId),
    label: step.label,
  };
  const front = locate(s.network, train.path, train.head);
  return front.edgeId === edgeId && Math.abs(front.distance - distance) < 0.05
    ? [detach]
    : [step, detach];
}
function formation(
  s: GameState,
  train: Consist,
  orders: CargoOrder[],
): ShuntStep[] | null {
  if (
    s.vehicles[train.vehicleIds[0]].kind !== 'locomotive' &&
    s.vehicles[train.vehicleIds.at(-1)!].kind !== 'locomotive'
  )
    return null;
  const length = consistLength(s, train);
  const parts = occupancy(s);
  for (const edgeId of formationTracks(s)) {
    const size = s.network.edges[edgeId].geometry.length;
    if (
      size - 180 < length ||
      parts.some((p) => p.edgeId === edgeId && p.consistId !== train.id)
    )
      continue;
    for (const distance of [(size + length) / 2, (size - length) / 2]) {
      if (!room(s, train, edgeId, distance)) continue;
      return formationSteps(s, train, orders, edgeId, distance);
    }
  }
  return null;
}

function propose(
  s: GameState,
  node: Candidate,
  goal: Goal,
  orders: CargoOrder[],
): Proposal | null {
  const steps =
    goal === 'form'
      ? formation(s, node.train, orders)
      : delivery(s, node.train, orders);
  if (!steps) return null;
  return {
    steps: [...node.steps, ...steps],
    orderIds: orders.map((o) => o.id),
  };
}

function explore(
  s: GameState,
  queue: Candidate[],
  groups: Consist[],
  job: Search,
) {
  const { loco, goal, fixed } = job;
  let best: Proposal | null = null;
  let budget = SEARCH_LIMIT;
  for (const node of queue) {
    const orders = assignments(s, node.train, loco, goal, fixed);
    if (!orders) continue;
    const state = projectedState(s, node.train);
    if (
      orders.length > (best?.orderIds.length ?? 0) &&
      (!fixed || orders.length === fixed.length)
    )
      best = propose(state, node, goal, orders) ?? best;
    if (fixed && best) return best;
    if (node.steps.length >= MAX_GROUPS) continue;
    for (const group of groups) {
      if (!state.consists.includes(group)) continue;
      if (budget-- <= 0) break;
      const next = collect(state, node, group);
      if (next) queue.push(next);
    }
  }
  return best;
}

type Search = { loco: string; goal: Goal; fixed?: string[] };

function search(
  s: GameState,
  c: Consist,
  loco: string,
  goal: Goal,
  fixed?: string[],
) {
  const queue: Candidate[] = [
    { train: { ...c, movementMode: 'shunt' }, steps: [] },
  ];
  const groups = s.consists.filter(
    (g) =>
      g !== c &&
      available(s, g) &&
      assignments(s, g, loco, goal, fixed)?.length,
  );
  const best = explore(s, queue, groups, { loco, goal, fixed });
  if (best) return best;
  if (!groups.length && c.vehicleIds.length === 1)
    throw Error(
      goal === 'form'
        ? exchangeYard(s)
          ? 'Keine freien abholreifen Wagen für den Dg.'
          : 'Keine freien abholreifen eigenen Wagen.'
        : 'Keine freien eigenen Wagen mit offenem Ladeauftrag.',
    );
  throw Error(
    'Kein passender Fahrweg. Gleisbelegung, Nutzlänge, Wagenreihung und Handweichen prüfen.',
  );
}

export function dispatchShunting(
  s: GameState,
  locomotiveId: string,
  goal: Goal,
) {
  const c = locomotiveConsist(s, locomotiveId);
  if (
    !c ||
    automaticConsist(s, c) ||
    c.journey ||
    c.quarry ||
    c.reverseGoal ||
    c.pullOut
  )
    throw Error('Eine freie eigene Lok auswählen.');
  stopped(s, c);
  if (goal === 'form' && !formationTracks(s).length)
    throw Error('Kein Übergabegleis zur Zugbildung verfügbar.');
  const { steps, orderIds } = search(s, c, locomotiveId, goal);
  planShunting(s, locomotiveId, steps);
  shuntingOrder(s, locomotiveId)!.dispatch = { goal, orderIds, retryAt: 0 };
}

export function refreshDispatch(s: GameState, c: Consist, o: ShuntingOrder) {
  const job = o.dispatch;
  if (!job) return true;
  if (s.time < job.retryAt || c.uncoupling) return false;
  try {
    stopped(s, c);
    if (automaticConsist(s, c)) throw Error('Lok ist im Streckendienst.');
    const plan = search(s, c, o.locomotiveId, job.goal, job.orderIds);
    const prefix = o.steps.slice(0, o.current);
    if (prefix.length + plan.steps.length > MAX_SHUNT_STEPS) prefix.length = 0;
    o.steps = [...prefix, ...plan.steps];
    o.current = prefix.length;
    job.retryAt = 0;
    return true;
  } catch (error) {
    job.retryAt = s.time + 5;
    o.reason =
      error instanceof Error ? error.message : 'Warte auf freien Fahrweg.';
    return false;
  }
}
