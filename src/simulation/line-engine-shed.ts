import type { Consist, GameState, LineEngineJob } from '../shared/types';
import type { Goal } from './engine-guards';
import { tablePlan } from './level-depot';
import { lineEngine } from './line-engine-plan';
import { receivingYard } from './port-yard';
import { dispatchCommand } from './engine-commands';
import { bayAt } from './table-geometry';
import { consistLength, locate, occupancy } from './track';
import { releaseTraffic } from './traffic';

function reserved(s: GameState, c: Consist, edgeId: string) {
  const routes = [
    ...s.reservations,
    ...s.preparedRoutes.map((p) => p.reservation),
  ];
  return routes.some(
    (r) =>
      r.consistId !== c.id &&
      r.sections.some((section) => section.edgeId === edgeId),
  );
}

function blocked(s: GameState, c: Consist, edgeId: string) {
  return (
    occupancy(s).some((o) => o.edgeId === edgeId && o.consistId !== c.id) ||
    reserved(s, c, edgeId)
  );
}

function drive(s: GameState, c: Consist, goal: Goal) {
  dispatchCommand(
    s,
    { type: 'driveTo', consistId: c.id, ...goal },
    { automatic: true, prepared: false },
  );
  return false;
}

type Crossing = { stall: number; target: Goal; out: boolean };
export function tableCrossing(
  s: GameState,
  c: Consist,
  { stall, target, out }: Crossing,
) {
  if (c.journey || c.speed || c.target !== null) return false;
  if (c.service || c.uncoupling || c.vehicleIds.length !== 1)
    throw Error('Lok für die Drehscheibe freimachen.');
  const table = s.turntable!;
  if (table.angle !== table.target) return false;
  if (!releaseTraffic(s, c)) throw Error('Fahrstraße noch festgelegt.');
  const front = locate(s.network, c.path, c.head);
  if (
    front.edgeId === target.edgeId &&
    Math.abs(front.distance - target.distance) < 0.15
  )
    return true;
  return cross(s, c, { stall, target, out }, front.edgeId);
}
function cross(
  s: GameState,
  c: Consist,
  { stall, target, out }: Crossing,
  edgeId: string,
) {
  const table = s.turntable!;
  const plan = tablePlan(s.network);
  const onTable = edgeId === plan.edge;
  if (blocked(s, c, plan.edge)) throw Error('Drehscheibe belegt.');
  if (blocked(s, c, target.edgeId)) throw Error('Gleis zum Lokstand belegt.');
  const required = out === onTable ? bayAt(plan, 0).stall : stall;
  const bay = bayAt(plan, table.angle);
  if (bay.stall !== required) {
    dispatchCommand(
      s,
      { type: 'turnTable', stall: required },
      { automatic: true, prepared: false },
    );
    return false;
  }
  if (onTable) return drive(s, c, target);
  const sign = out === (table.angle === bay.angle) ? -1 : 1;
  const distance = plan.radius + (sign * consistLength(s, c)) / 2;
  return drive(s, c, { edgeId: plan.edge, distance });
}

export function throughShed(s: GameState, job: LineEngineJob, c: Consist) {
  if (s.time < job.until) return false;
  const engine = lineEngine(s, job.locomotiveId)!;
  const out = job.phase === 'leavingShed';
  const target = out ? receivingYard(s).home : engine.home;
  try {
    const done = tableCrossing(s, c, { out, target, stall: engine.stall! });
    const table = s.turntable!;
    job.waitReason =
      table.angle !== table.target
        ? 'Drehscheibe dreht auf Stand ' +
          bayAt(tablePlan(s.network), table.target).stall +
          '.'
        : '';
    return done;
  } catch (e) {
    job.until = s.time + 2;
    job.waitReason = e instanceof Error ? e.message : String(e);
    return false;
  }
}
