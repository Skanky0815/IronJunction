import { tablePlan } from './level-depot';
import { turnTable } from './turntable';
import { controlCab, guardCab } from './cab';
import { guardLinked } from './linked-trip';
import { dispatchShunting } from './shunting-dispatch';
import { attachExpressGoods } from './express-goods-attach';
import { startStationCargo } from './station-loading';
import { startQuarryLoading } from './quarry-loading';
import { setShuntPermit } from './shunt-permits';
import { returnTransfer } from './transfer-return';
import { requestPickupWagons } from './transfer-pickup-command';
import { buyNeighbourCoal } from './neighbour-coal';
import {
  cancelTransfer,
  departTransfer,
  confirmTransferFormation,
} from './transfer-depart';
import {
  cancelShunting,
  pauseShunting,
  planShunting,
  startShunting,
} from './shunting-plan';
import { buyVehicle } from './procurement';
import { setPurchasePickup } from './purchase-pickup';
import { driveToCoalCrane } from './engine-coal-crane';
import { driveToWaterCrane } from './engine-water-crane';
import { clearPullOut, startPullOut } from './engine-pull-out';
import { driveToWorkshop } from './engine-workshop';
import { setBlockPostMode } from './engine-block-commands';
import { endServiceDay } from './day-end';
import { emergencyClearance } from './emergency-clearance';
import { offerService } from './service-dispatch';
import { offerTransfer } from './transfer-dispatch';
import {
  cancelNeighbourWagonRequest,
  requestNeighbourWagons,
} from './neighbour-wagon-requests';
import { setTransferWagonDestination } from './transfer-wagon-note';
import { discardTransferDraft, saveTransferDraft } from './transfer-drafts';
import { operateBlock, releasePermission } from './block-form-a';
import { grantDispatch, revokeDispatch } from './virtual-line-dispatch';
import type { Command, Consist, GameState, ServiceId } from '../shared/types';
import { configurePassenger } from './passenger';
import { configureThrough } from './through';
import { givePrecedence } from './dispatching';
import { stampTrain } from './timetable';
import { assignLocomotive, classAssignment } from './locomotive-assignment';
import { assignTrainFormation } from './passenger-formation';
import { automaticConsist, configureFreight, requestFreight } from './freight';
import { foreignFreightModel } from './freight-locomotive';
import { assignTransportWagon } from './wagon-assignment';
import { cancelTransport } from './economy';
import {
  lockDetectedRoute,
  prepareRoute,
  releasePreparedRoute,
  releaseRoute,
} from './engine-route-commands';
import {
  clearRadioLog,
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
function newAssignment(
  s: GameState,
  service: ServiceId,
  model: string | undefined,
) {
  return model && !s[service] ? classAssignment(s, model) : undefined;
}
const throughSchedule: GlobalHandlers['throughSchedule'] = (s, c) =>
  configureThrough(
    s,
    c.service,
    c.enabled,
    c.interval,
    newAssignment(s, c.service, c.locomotiveModel),
  );
const formationCommand: GlobalHandlers['assignTrainFormation'] = (s, c) =>
  assignTrainFormation(s, c.service, c.formation);
function serviceHandlers(): Pick<
  GlobalHandlers,
  | 'freightSchedule'
  | 'passengerSchedule'
  | 'throughSchedule'
  | 'requestFreight'
  | 'assignLocomotive'
  | 'assignTrainFormation'
  | 'givePrecedence'
  | 'stampTrain'
> {
  return {
    freightSchedule: (s, c) => configureFreight(s, c.enabled, c.interval),
    passengerSchedule: (s, c) =>
      configurePassenger(
        s,
        c.enabled,
        c.interval,
        newAssignment(s, 'passenger', c.locomotiveModel),
      ),
    throughSchedule,
    requestFreight: requestFreightCommand,
    assignLocomotive: (s, c) => assignLocomotive(s, c.service, c.model),
    assignTrainFormation: formationCommand,
    givePrecedence: (s, c) => givePrecedence(s, c.service, c.runId),
    stampTrain: (s, c) => stampTrain(s, c.service, c.number),
  };
}
function shuntingHandlers(): Pick<
  GlobalHandlers,
  | 'cab'
  | 'dispatchShunting'
  | 'planShunting'
  | 'startShunting'
  | 'pauseShunting'
  | 'cancelShunting'
> {
  return {
    cab: controlCab,
    dispatchShunting: (s, c) => dispatchShunting(s, c.locomotiveId, c.goal),
    planShunting: (s, c) => planShunting(s, c.locomotiveId, c.steps),
    startShunting: (s, c) => startShunting(s, c.locomotiveId),
    pauseShunting: (s, c) => pauseShunting(s, c.locomotiveId),
    cancelShunting: (s, c) => cancelShunting(s, c.locomotiveId),
  };
}
function loadQuarry(
  s: GameState,
  command: { consistId: string; track?: string },
) {
  const c = s.consists.find((c) => c.id === command.consistId);
  if (!c) throw Error('Lokomotive auswählen.');
  startQuarryLoading(s, c, undefined, command.track);
}
function transferDraftHandlers(): Pick<
  GlobalHandlers,
  | 'setTransferWagonDestination'
  | 'saveTransferDraft'
  | 'discardTransferDraft'
  | 'requestNeighbourWagons'
  | 'cancelNeighbourWagonRequest'
> {
  return {
    setTransferWagonDestination: (s, c) =>
      setTransferWagonDestination(s, c.wagonIds, c.neighbourId),
    requestNeighbourWagons: (s, c) =>
      requestNeighbourWagons(s, c.neighbourId, c.need),
    cancelNeighbourWagonRequest: (s, c) =>
      cancelNeighbourWagonRequest(s, c.requestId),
    saveTransferDraft: (s, c) => saveTransferDraft(s, c.draft),
    discardTransferDraft: (s, c) => discardTransferDraft(s, c.locomotiveId),
  };
}
function transferHandlers(): Pick<
  GlobalHandlers,
  | 'offerService'
  | 'offerTransfer'
  | 'departTransfer'
  | 'cancelTransfer'
  | 'returnTransfer'
  | 'requestPickupWagons'
  | 'buyNeighbourCoal'
  | 'confirmTransferFormation'
> {
  return {
    offerService: (s, c) => offerService(s, c.lineId, c.consistId, c.visit),
    offerTransfer: (s, c) => offerTransfer(s, c.tripId),
    departTransfer: (s, c) =>
      departTransfer(s, c.consistId, c.neighbourId, c.formation),
    confirmTransferFormation: (s, c) =>
      confirmTransferFormation(s, c.locomotiveId, c.formation),
    cancelTransfer: (s, c) => cancelTransfer(s, c.locomotiveId),
    returnTransfer: (s, c) =>
      returnTransfer(s, c.locomotiveId, c.wagonIds, c.formation),
    requestPickupWagons: (s, c) => requestPickupWagons(s, c.locomotiveId),
    buyNeighbourCoal: (s, c) =>
      buyNeighbourCoal(s, c.locomotiveId, c.vehicleId, c.amount, c.target),
  };
}
function depotHandlers(): Pick<
  GlobalHandlers,
  | 'turnTable'
  | 'driveToSand'
  | 'driveToWaterCrane'
  | 'driveToCoalCrane'
  | 'driveToSlagPit'
  | 'driveToWorkshop'
  | 'pullOut'
> {
  return {
    turnTable,
    driveToSand: driveToWaterCrane,
    driveToWaterCrane,
    driveToCoalCrane,
    driveToSlagPit: driveToWorkshop,
    driveToWorkshop,
    pullOut: startPullOut,
  };
}
function procurementHandlers(): Pick<
  GlobalHandlers,
  'buyVehicle' | 'purchasePickup'
> {
  return {
    buyVehicle: (s, c) => buyVehicle(s, c.model, c.administration),
    purchasePickup: (s, c) => setPurchasePickup(s, c.purchaseId, c.pickup),
  };
}
function lineHandlers(): Pick<
  GlobalHandlers,
  | 'requestLinePermission'
  | 'blockPostMode'
  | 'grantDispatch'
  | 'revokeDispatch'
  | 'forwardBlock'
  | 'returnBlock'
  | 'releasePermission'
> {
  return {
    forwardBlock: operateBlock,
    returnBlock: operateBlock,
    releasePermission: (s, c) => releasePermission(s, c.lineId),
    requestLinePermission: requestLine,
    blockPostMode: setBlockPostMode,
    revokeDispatch: (s, c) => revokeDispatch(s, c.consistId),
    grantDispatch: (s, c) => grantDispatch(s, c.consistId),
  };
}
function dayHandlers(): Pick<
  GlobalHandlers,
  'pause' | 'clearRadioLog' | 'endDay' | 'emergencyClearance' | 'speed'
> {
  return {
    pause: togglePause,
    clearRadioLog,
    endDay: endServiceDay,
    emergencyClearance,
    speed: setSimulationSpeed,
  };
}
function createGlobalHandlers(): GlobalHandlers {
  return {
    attachExpressGoods: (s, c) => attachExpressGoods(s, c.consistId),
    stationCargo: startStationCargo,
    loadQuarry,
    lockDetectedRoute,
    prepareRoute,
    releasePreparedRoute,
    shuntPermit: setShuntPermit,
    ...dayHandlers(),
    ...lineHandlers(),
    interlockingMode: setInterlockingMode,
    ...serviceHandlers(),
    assignTransportWagon: (s, c) =>
      assignTransportWagon(s, c.transportId, c.vehicleId, c.amount),
    cancelTransport: (s, c) => cancelTransport(s, c.transportId),
    releaseRoute,
    driveTo,
    ...depotHandlers(),
    planMove,
    setRoute,
    startRoute,
    signal: setSignal,
    switch: throwSwitch,
    ...procurementHandlers(),
    ...shuntingHandlers(),
    ...transferHandlers(),
    ...transferDraftHandlers(),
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
const UNCOUPLING_ALLOWED: Command['type'][] = [
  'stop',
  'split',
  'planShunting',
  'startShunting',
  'pauseShunting',
  'cancelShunting',
];
function addressedConsist(s: GameState, command: Command) {
  const id =
    'vehicleId' in command
      ? command.vehicleId
      : 'locomotiveId' in command
        ? command.locomotiveId
        : null;
  if ('consistId' in command)
    return s.consists.find((c) => c.id === command.consistId);
  return id ? s.consists.find((c) => c.vehicleIds.includes(id)) : undefined;
}
export function dispatchCommand(
  s: GameState,
  command: Command,
  context: CommandContext,
) {
  const own = addressedConsist(s, command);
  if (
    s.turntable &&
    s.turntable.angle !== s.turntable.target &&
    own?.path.some((p) => p.edgeId === tablePlan(s.network).edge)
  )
    throw Error('Drehscheibe dreht noch.');
  const direct = 'consistId' in command ? own : undefined;
  if (!context.automatic && direct?.quarry && command.type !== 'stop')
    throw Error('Schotterverladung zuerst anhalten.');
  if (own?.uncoupling && !UNCOUPLING_ALLOWED.includes(command.type))
    throw Error(
      'Fritz kuppelt gerade ab. Der Zug bleibt stehen, bis er wieder auf der Bühne ist.',
    );
  guardLinked(s, own, command);
  guardCab(own, command);
  clearPullOut(s, command);
  const handler = (
    (globalTable ??= createGlobalHandlers()) as Partial<
      Record<Command['type'], AnyGlobalHandler>
    >
  )[command.type];
  if (handler) handler(s, command, context);
  else runConsistCommand(s, command as ConsistCommand, context);
}

function requestFreightCommand(
  s: GameState,
  c: Extract<Command, { type: 'requestFreight' }>,
) {
  const assignment = c.drawLocomotive
    ? classAssignment(s, foreignFreightModel(s), s.freight?.locomotiveId)
    : newAssignment(s, 'freight', c.locomotiveModel);
  requestFreight(s, assignment, c.stationId);
}
