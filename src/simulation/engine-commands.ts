import { setBlockPostMode } from './engine-block-commands';
import type { Command, Consist, GameState } from '../shared/types';
import { configurePassenger } from './passenger';
import { givePrecedence } from './dispatching';
import { assignLocomotive, classAssignment } from './locomotive-assignment';
import { automaticConsist, configureFreight, requestFreight } from './freight';
import {
  lockDetectedRoute,
  prepareRoute,
  releasePreparedRoute,
  releaseRoute,
} from './engine-route-commands';
import {
  requestLine,
  setInterlockingMode,
  setSignal,
  setSimulationSpeed,
  throwSwitch,
  togglePause,
} from './engine-control-commands';
import {
  driveTo,
  planMove,
  setRoute,
  startRoute,
} from './engine-drive-commands';
import { moveConsist } from './engine-move';
import { coupleConsist, splitConsist } from './engine-coupling';
import {
  reportFreightReady,
  reverseDirection,
  setMovementMode,
  startCargoWork,
  startService,
  stopConsist,
} from './engine-consist-commands';
import type {
  CommandContext,
  ConsistCommand,
  ConsistHandlers,
  GlobalHandlers,
} from './engine-command-types';

type AnyGlobalHandler = (
  s: GameState,
  command: Command,
  context: CommandContext,
) => void;
type AnyConsistHandler = (
  s: GameState,
  c: Consist,
  command: Command,
  context: CommandContext,
) => void;
let globalTable: GlobalHandlers | undefined;
let consistTable: ConsistHandlers | undefined;
function serviceHandlers(): Pick<
  GlobalHandlers,
  | 'freightSchedule'
  | 'passengerSchedule'
  | 'requestFreight'
  | 'assignLocomotive'
  | 'givePrecedence'
> {
  return {
    freightSchedule: (s, c) => configureFreight(s, c.enabled, c.interval),
    passengerSchedule: (s, c) =>
      configurePassenger(
        s,
        c.enabled,
        c.interval,
        c.locomotiveModel && !s.passenger
          ? classAssignment(s, c.locomotiveModel)
          : undefined,
      ),
    requestFreight: (s, c) =>
      requestFreight(
        s,
        c.locomotiveModel && !s.freight
          ? classAssignment(s, c.locomotiveModel)
          : undefined,
      ),
    assignLocomotive: (s, c) => assignLocomotive(s, c.service, c.model),
    givePrecedence: (s, c) => givePrecedence(s, c.service),
  };
}
function createGlobalHandlers(): GlobalHandlers {
  return {
    lockDetectedRoute,
    prepareRoute,
    releasePreparedRoute,
    pause: togglePause,
    speed: setSimulationSpeed,
    requestLinePermission: requestLine,
    blockPostMode: setBlockPostMode,
    interlockingMode: setInterlockingMode,
    ...serviceHandlers(),
    releaseRoute,
    driveTo,
    planMove,
    setRoute,
    startRoute,
    signal: setSignal,
    switch: throwSwitch,
  };
}
function createConsistHandlers(): ConsistHandlers {
  return {
    cargo: startCargoWork,
    readyFreight: reportFreightReady,
    movementMode: setMovementMode,
    service: startService,
    stop: stopConsist,
    reverse: reverseDirection,
    split: splitConsist,
    couple: coupleConsist,
    move: moveConsist,
  };
}
function runConsistCommand(
  s: GameState,
  command: ConsistCommand,
  context: CommandContext,
) {
  const c = s.consists.find((x) => x.id === command.consistId);
  if (!c) throw Error('Verband nicht gefunden.');
  if (!context.automatic && automaticConsist(s, c))
    throw Error('Dieser Verband wird vom Streckendienst bedient.');
  const handler = (
    (consistTable ??= createConsistHandlers()) as Partial<
      Record<Command['type'], AnyConsistHandler>
    >
  )[command.type];
  handler?.(s, c, command, context);
}
export function dispatchCommand(
  s: GameState,
  command: Command,
  context: CommandContext,
) {
  const handler = (
    (globalTable ??= createGlobalHandlers()) as Partial<
      Record<Command['type'], AnyGlobalHandler>
    >
  )[command.type];
  if (handler) handler(s, command, context);
  else runConsistCommand(s, command as ConsistCommand, context);
}
