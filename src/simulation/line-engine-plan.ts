import { receivingYard } from './port-yard';
import { mixedTargets, distributionReason } from './region-transfer';
import type {
  Consist,
  GameState,
  Leg,
  LineEngineJob,
  ShuntStep,
} from '../shared/types';
import type { Goal } from './engine-guards';
import { collect, project } from './shunting-search';
import { stationOf } from './station-arrival';
import { reversedCopy } from './journey-reach';
import { turnPoint } from './journey-turns';
import { manBrakesUpTo } from './brake-manning';
import { neighbourPortal } from './neighbour-connection';
import { exitGoal } from './portals';
import { consistLength, locate, routeTo } from './track';
import { formationReport, transferBrakeRule } from './transfer-formation';
import { wagonReleaseReason } from './wagon-handover';
import { openTrip } from './transfer-depart';
import { onTransferTrack } from './transfer-staging';

const GROUP_BUSY = 'Die Wagengruppe zuerst anhalten und die Lok abkuppeln.';
const ENGINE_BUSY = 'Die Streckenlok ist unterwegs oder nicht frei.';

export function lineEngineJob(s: GameState, locomotiveId: string) {
  return s.transfers.lineEngines?.jobs.find(
    (job) => job.locomotiveId === locomotiveId,
  );
}

export function lineEngine(s: GameState, locomotiveId: string) {
  return s.transfers.lineEngines?.engines.find(
    (engine) => engine.locomotiveId === locomotiveId,
  );
}

export function consistWith(s: GameState, vehicleId: string) {
  return s.consists.find((c) => c.vehicleIds.includes(vehicleId));
}

export function engineFree(s: GameState, locomotiveId: string) {
  const c = consistWith(s, locomotiveId);
  return (
    !!lineEngine(s, locomotiveId) &&
    c?.vehicleIds.length === 1 &&
    !c.offstage &&
    !c.speed &&
    !c.journey &&
    !c.service &&
    !c.uncoupling &&
    !c.cab &&
    !s.shunting.some(
      (o) =>
        o.locomotiveId === locomotiveId &&
        ['running', 'paused'].includes(o.status),
    ) &&
    c.target === null &&
    !lineEngineJob(s, locomotiveId) &&
    !openTrip(s, locomotiveId)
  );
}

export function freeLineEngine(s: GameState) {
  return s.transfers.lineEngines?.engines.find((engine) =>
    engineFree(s, engine.locomotiveId),
  )?.locomotiveId;
}

function groupReason(s: GameState, group: Consist) {
  if (
    group.vehicleIds.some((id) => s.vehicles[id].kind === 'locomotive') ||
    group.speed !== 0 ||
    group.uncoupling
  )
    return GROUP_BUSY;
  if (
    s.transfers.lineEngines?.jobs.some((job) =>
      job.wagonIds.some((id) => group.vehicleIds.includes(id)),
    )
  )
    return 'Diese Wagengruppe ist schon einer Streckenlok zugeteilt.';
  if (!onTransferTrack(s, group))
    return 'Den Zug vollständig auf ein Übergabegleis stellen.';
  return wagonReleaseReason(s, group.vehicleIds);
}

export function exitSide(s: GameState, group: Consist, neighbourId: string) {
  const portal = neighbourPortal(s.network, neighbourId, 'outbound');
  if (!portal) return null;
  const goal = exitGoal(s.network, portal);
  for (const train of [group, reversedCopy(s, group)]) {
    const front = locate(s.network, train.path, train.head);
    const route = routeTo(s.network, front, goal.edgeId, goal.distance, true);
    if (route) return { vehicleIds: train.vehicleIds, legs: route.legs };
  }
  return null;
}

export function lineFormation(
  s: GameState,
  locomotiveId: string,
  wagonIds: string[],
  neighbourId: string,
) {
  const ids = [locomotiveId, ...wagonIds];
  const vehicles = ids.map((id) => s.vehicles[id]);
  const rule = transferBrakeRule(s, neighbourId);
  const brakemen =
    manBrakesUpTo(vehicles, rule) ??
    wagonIds.filter((id) => s.vehicles[id].kind === 'wagon');
  return formationReport(s, ids, neighbourId, brakemen, []);
}

export function lineEngineReason(
  s: GameState,
  group: Consist,
  neighbourId: string,
  locomotiveId = freeLineEngine(s),
) {
  if (!locomotiveId || !engineFree(s, locomotiveId)) return ENGINE_BUSY;
  const reason = groupReason(s, group);
  if (reason) return reason;
  if (mixedTargets(s, group, neighbourId))
    return 'Im Zug stehen Wagen mit einem anderen Ziel.';
  const side = exitSide(s, group, neighbourId);
  if (!side) return 'Von diesem Gleis führt kein Fahrweg zum Ziel.';
  const pathError = distributionReason(
    s,
    [locomotiveId, ...side.vehicleIds],
    neighbourId,
  );
  if (pathError) return pathError;
  const report = lineFormation(s, locomotiveId, side.vehicleIds, neighbourId);
  if (report.violations.some((v) => v.code === 'pwg'))
    return 'Den Pwg an das Zugende stellen, an dem die Streckenlok ansetzt.';
  return report.violations[0]?.message ?? null;
}

function track(s: GameState, edgeId: string) {
  return s.network.edges[edgeId].name.split(' · ')[0];
}

function approachPoints(s: GameState, legs: Leg[], length: number) {
  return legs
    .slice(1)
    .map((leg) => turnPoint(s.network, leg, length))
    .filter((goal) => goal !== null);
}

function detours(s: GameState): Goal[] {
  return stationOf(s.network).freightTrackIds.map((edgeId) => ({
    edgeId,
    distance: s.network.edges[edgeId].geometry.length / 2,
  }));
}

function driveSteps(s: GameState, goals: Goal[]): ShuntStep[] {
  return goals.map((goal) => ({
    kind: 'drive',
    ...goal,
    label: track(s, goal.edgeId),
  }));
}

function follow(s: GameState, engine: Consist, goals: Goal[]) {
  let train: Consist | null = { ...engine, movementMode: 'shunt' };
  for (const goal of goals) train = train && project(s, train, goal);
  return train && { train, steps: driveSteps(s, goals) };
}

export function couplingSteps(
  s: GameState,
  engine: Consist,
  group: Consist,
  neighbourId: string,
): ShuntStep[] | null {
  const side = exitSide(s, group, neighbourId);
  if (!side) return null;
  const points = approachPoints(s, side.legs, consistLength(s, engine));
  for (const via of [[], ...detours(s).map((goal) => [goal])])
    for (const point of points) {
      const start = follow(s, engine, [...via, point]);
      const plan = start && collect(s, start, group);
      if (plan) return plan.steps;
    }
  return null;
}

export function homeSteps(
  s: GameState,
  engine: Consist,
  job: LineEngineJob,
): ShuntStep[] | null {
  const enginePlan = lineEngine(s, job.locomotiveId)!;
  const home = enginePlan.stall ? receivingYard(s).home : enginePlan.home;
  const wagonIds = engine.vehicleIds.filter((id) => id !== job.locomotiveId);
  const alone = engineAlone(s, engine, job.locomotiveId);
  for (const via of [[], ...detours(s).map((goal) => [goal])]) {
    const plan = follow(s, alone, [...via, home]);
    if (!plan) continue;
    const label = `${wagonIds.length} Wagen abstellen`;
    return wagonIds.length
      ? [{ kind: 'detach', wagonIds, label }, ...plan.steps]
      : plan.steps;
  }
  return null;
}

function engineAlone(s: GameState, c: Consist, locomotiveId: string) {
  const front = c.vehicleIds[0] === locomotiveId ? c : reversedCopy(s, c);
  return { ...front, vehicleIds: [locomotiveId] };
}

const PATH_BLOCKED =
  'Die Streckenlok findet keinen freien Rangierweg. Ausfahrseite und ein Gütergleis freimachen.';

function thrown(s: GameState, id: string): GameState {
  const switches = s.network.switches.map((sw) =>
    sw.id === id
      ? { ...sw, active: sw.branches.find((edge) => edge !== sw.active)! }
      : sw,
  );
  return { ...s, network: { ...s.network, switches } };
}

export function blockedReason(
  s: GameState,
  plan: (state: GameState) => ShuntStep[] | null,
) {
  const wrong = s.network.switches.find(
    (sw) => sw.hand && plan(thrown(s, sw.id)),
  );
  return wrong
    ? `Handweiche ${wrong.id} umstellen, sonst kommt die Streckenlok nicht durch.`
    : PATH_BLOCKED;
}
