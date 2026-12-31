import { pointLoading } from './point-loading';
import { freightPlan } from './level-freight';
import type {
  CargoOrder,
  Consist,
  GameState,
  ShuntStep,
  ShuntingOrder,
} from '../shared/types';
import { cargoBusy, inZone } from './cargo';
import { emit } from './engine-events';
import { stopped } from './engine-guards';
import { automaticConsist } from './freight';
import { siteLabel } from './industries';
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
import {
  firstMove,
  handSwitchReason,
  withFreeHandSwitches,
} from './shunting-approach';
import { collectBehind } from './shunting-stands';
import { formation, track } from './shunting-formation';
import { collect, project, type Candidate } from './shunting-search';
import { consistLength, locate, occupancy, transitions } from './track';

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
  if (!compatibleDelivery(s, orders, goal, fixed)) return null;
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

function locomotiveFree(s: GameState, train: Consist, site: string) {
  const loco = train.vehicleIds.findIndex(
    (id) => s.vehicles[id].kind === 'locomotive',
  );
  if (loco === train.vehicleIds.length - 1) return true;
  const tip = locate(s.network, train.path, train.head);
  return (
    loco === 0 &&
    tip.edgeId === site &&
    loadingFacility(site, s)?.handling !== 'quarry' &&
    transitions(s.network, tip, 'all').length > 0
  );
}

export function deliveryPoint(
  s: GameState,
  train: Consist,
  orders: CargoOrder[],
) {
  const { site } = orders[0];
  const zone = loadingZone(s.network, site, orders[0].commodity);
  const quarry = pointLoading(s, orders[0]);
  const clearance = freightPlan(s).deliveryClearance?.[site] ?? 10;
  const distance = quarry
    ? quarrySite(s.network, site).distance - 10
    : Math.min(
        zone.high - 1,
        s.network.edges[site].geometry.length - clearance,
      );
  const at = project(s, train, { edgeId: site, distance });
  if (!at || !locomotiveFree(s, at, site)) return null;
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
  return track(s, site, distance);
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
  if (!pointLoading(s, orders[0]) && orders.every((o) => inZone(s, o)))
    return [cargo];
  if (
    pointLoading(s, orders[0]) &&
    locate(s.network, train.path, train.head).edgeId === site
  )
    return [cargo];
  const point = deliveryPoint(s, train, orders);
  return point ? [point, cargo] : null;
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

function collector(s: GameState, node: Candidate, behind?: boolean) {
  if (behind) return collectBehind(s, node);
  return (group: Consist) => collect(s, node, group) ?? [];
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
    const gather = collector(state, node, job.behind);
    for (const group of groups) {
      if (!state.consists.includes(group)) continue;
      if (budget-- <= 0) break;
      queue.push(...[gather(group)].flat());
    }
  }
  return best;
}

type Search = {
  loco: string;
  goal: Goal;
  fixed?: string[];
  behind?: boolean;
};

function placed(s: GameState, group: Consist, goal: Goal) {
  if (goal === 'form') return false;
  return group.vehicleIds.every((id) => {
    const order = s.orders.find((o) => o.vehicleId === id);
    return !!order && !pointLoading(s, order) && inZone(s, order);
  });
}

function freeGroups(s: GameState, c: Consist, job: Search) {
  return s.consists.filter(
    (g) =>
      g !== c &&
      available(s, g) &&
      !placed(s, g, job.goal) &&
      assignments(s, g, job.loco, job.goal, job.fixed)?.length,
  );
}

function handSwitchStates(s: GameState) {
  const hand = s.network.switches.some((sw) => sw.hand);
  return hand ? [s, withFreeHandSwitches(s)] : [s];
}

type SearchArgs = [c: Consist, loco: string, goal: Goal, fixed?: string[]];

function search(
  s: GameState,
  c: Consist,
  loco: string,
  goal: Goal,
  fixed?: string[],
) {
  const start: Candidate = {
    train: { ...c, movementMode: 'shunt' },
    steps: [],
  };
  const job = { loco, goal, fixed };
  const groups = freeGroups(s, c, job);
  for (const behind of [false, true])
    for (const state of handSwitchStates(s)) {
      const best = explore(state, [start], groups, { ...job, behind });
      if (best) return best;
    }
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

function resolve(s: GameState, ...job: SearchArgs) {
  const plan = search(s, ...job);
  const train: Consist = { ...job[0], movementMode: 'shunt' };
  const { turn, switchIds } = firstMove(s, train, plan.steps[0]);
  const first = turn ? [track(s, turn.edgeId, turn.distance)] : [];
  return { ...plan, steps: [...first, ...plan.steps], switchIds };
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
  const { steps, orderIds, switchIds } = resolve(s, c, locomotiveId, goal);
  planShunting(s, locomotiveId, steps);
  if (switchIds.length) emit(s, handSwitchReason(s, switchIds));
  shuntingOrder(s, locomotiveId)!.dispatch = { goal, orderIds, retryAt: 0 };
}

export function refreshDispatch(s: GameState, c: Consist, o: ShuntingOrder) {
  const job = o.dispatch;
  if (!job) return true;
  if (s.time < job.retryAt || c.uncoupling) return false;
  try {
    stopped(s, c);
    if (automaticConsist(s, c)) throw Error('Lok ist im Streckendienst.');
    const plan = resolve(s, c, o.locomotiveId, job.goal, job.orderIds);
    if (plan.switchIds.length) throw Error(handSwitchReason(s, plan.switchIds));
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

function compatibleDelivery(
  s: GameState,
  orders: CargoOrder[],
  goal: Goal,
  fixed?: string[],
) {
  const remaining = orders.filter(
    (o) =>
      !(
        fixed &&
        goal === 'deliver' &&
        pointLoading(s, o) &&
        o.phase === 'ready'
      ),
  );
  if (
    goal === 'deliver' &&
    remaining.some((o) => pointLoading(s, o)) &&
    !remaining.every((o) => pointLoading(s, o))
  )
    return false;
  return compatible(remaining, goal);
}
