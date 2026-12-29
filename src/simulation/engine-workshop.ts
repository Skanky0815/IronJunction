import { serviceTrainAt, approachService } from './engine-service-arrival';
import { coupledAhead, craneOptions, engineArrival } from './crane-approach';
import type { TurnOption } from './journey-turns';
import { servedAlone, servedEngine } from './locomotive-condition';
import { locate } from './track';
import { overSlagPit, slagPitGoal, slagPitSpan } from './slag-pit';
import type { Consist, GameState, Vehicle } from '../shared/types';
import type { CommandContext, CommandOf } from './engine-command-types';
import type { Goal } from './engine-guards';
import { UNREACHABLE } from './switch-radio';
import { inDepot, standRange } from './service';
import { workshopGoal, workshopKind } from './workshop-goal';

function pitApproach(s: GameState, c: Consist, edgeId?: string) {
  const length = s.vehicles[c.vehicleIds[0]].length;
  const center = locate(s.network, c.path, c.head - length / 2);
  const goal = slagPitGoal(s.network, length, 1, edgeId);
  if (
    goal &&
    center.edgeId === goal.edgeId &&
    center.distance > goal.distance - length / 2
  )
    return slagPitGoal(s.network, length, -1, edgeId);
  return goal;
}

function pitOptions(s: GameState, v: Vehicle, edgeId?: string) {
  const pit = slagPitSpan(s.network, edgeId);
  if (!pit) return [];
  const site = { edgeId: pit.edgeId, distance: (pit.low + pit.high) / 2 };
  return craneOptions(s, v, site, () => 0);
}

function standOptions(s: GameState, v: Vehicle, edgeId?: string) {
  const goal = workshopGoal(s.network, edgeId);
  const stand = goal && standRange(s.network, goal.edgeId);
  if (!goal || !stand) return [];
  return ([1, -1] as const).flatMap((facing): TurnOption[] => {
    const rear = goal.distance - coupledAhead(s, v, facing) - v.length;
    return rear >= stand.low ? [{ goal, direction: 1, facing }] : [];
  });
}

function coupledGoal(s: GameState, c: Consist, v: Vehicle, all: TurnOption[]) {
  const pushed = all.filter((o) => !coupledAhead(s, v, o.facing));
  const goal = engineArrival(s, c, v, pushed) ?? engineArrival(s, c, v, all);
  if (goal) return goal;
  throw Error(
    s.turntable
      ? 'Auf die Drehscheibe passt nur eine Lok. Loks davor trennen.'
      : UNREACHABLE,
  );
}

function servicePoint(
  s: GameState,
  c: Consist,
  v: Vehicle,
  slag: boolean,
  edgeId?: string,
): Goal | null {
  const goal = slag
    ? pitApproach(s, servedAlone(s, c), edgeId)
    : workshopGoal(s.network, edgeId);
  if (!goal) throw Error('Versorgungsstand nicht vorhanden.');
  const engine = servedAlone(s, c);
  const aligned = slag
    ? overSlagPit(s, engine, goal.edgeId)
    : inDepot(s, engine, goal.edgeId);
  if (aligned) return null;
  if (c.vehicleIds.length === 1) return goal;
  const options = slag ? pitOptions(s, v, edgeId) : standOptions(s, v, edgeId);
  return coupledGoal(s, c, v, options);
}

export function driveToWorkshop(
  s: GameState,
  command: CommandOf<'driveToWorkshop' | 'driveToSlagPit'>,
  context: CommandContext,
) {
  const c = serviceTrainAt(s, command.vehicleId, context);
  const slag = command.type === 'driveToSlagPit';
  const kind = slag ? 'deslag' : workshopKind(command.edgeId, s.network);
  const v = servedEngine(s, c);
  if (!v) throw Error('Lok ohne Wagen zum Versorgungsstand fahren.');
  const goal = servicePoint(s, c, v, slag, command.edgeId);
  return approachService(s, c, context, kind, goal);
}
