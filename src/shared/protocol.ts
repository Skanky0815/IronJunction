import type { Railway } from './railways';
import type {
  Arrival,
  Commodity,
  IndustryId,
  NeighbourWagonRequest,
  GameState,
  Network,
  TrackEdge,
  ServiceFormation,
  ServiceId,
  ServiceKind,
  ShuntStep,
  MovementMode,
  ThroughServiceId,
  TransferFormationApproval,
  TransferDraft,
  WagonNeed,
} from './types';
import type { CargoStep } from './shunting-types';
import type { LinkedAnswer, LinkedInfo, LinkedStart } from './linked-protocol';
export type CabAction =
  | { kind: 'request'; id: string; via?: string }
  | { kind: 'reportFree' | 'ask' | 'withdraw' }
  | { kind: 'take' | 'return' | 'reset' }
  | { kind: 'direction' | 'throttle' | 'brake' | 'locoBrake'; value: number }
  | { kind: 'clearRoute' | 'drains' }
  | {
      kind: 'step';
      lever: 'brake' | 'locoBrake' | 'direction' | 'throttle';
      delta: 1 | -1;
    }
  | { kind: 'route'; edgeId: string; distance: number };
export type Command =
  | {
      type: 'regionalFreight';
      action: import('./regional-freight').FreightAction;
    }
  | { type: 'turnTable'; stall: number }
  | { type: 'turnTable'; reverse: true }
  | { type: 'cab'; locomotiveId: string; action: CabAction }
  | { type: 'stationCargo'; consistId: string; step: CargoStep }
  | {
      type: 'loadQuarry';
      consistId: string;
      track?: import('./types').LoadingSite;
    }
  | { type: 'pullOut'; consistId: string; signalId: string }
  | { type: 'driveToCoalCrane'; vehicleId: string; craneId: string }
  | { type: 'driveToSand'; vehicleId: string; craneId: string }
  | { type: 'driveToWaterCrane'; vehicleId: string; craneId: string }
  | { type: 'driveToSlagPit'; vehicleId: string; edgeId?: string }
  | { type: 'driveToWorkshop'; vehicleId: string; edgeId?: string }
  | { type: 'lockDetectedRoute'; signalId: string; expectedEdgeId?: string }
  | {
      type: 'driveTo';
      consistId: string;
      edgeId: string;
      distance: number;
      arrival?: Arrival;
    }
  | { type: 'prepareRoute'; signalId: string; edgeId: string; distance: number }
  | { type: 'releasePreparedRoute'; routeId: string }
  | {
      type: 'shuntPermit';
      consistId: string;
      markerId: string;
      granted: boolean;
    }
  | { type: 'speed'; speed: number }
  | { type: 'pause' }
  | { type: 'clearRadioLog' }
  | { type: 'endDay' }
  | { type: 'emergencyClearance' }
  | { type: 'offerService'; lineId: string; consistId: string; visit: number }
  | { type: 'offerTransfer'; tripId: string }
  | { type: 'forwardBlock'; lineId: string; consistId: string }
  | { type: 'returnBlock'; lineId: string; consistId: string }
  | { type: 'releasePermission'; lineId: string }
  | { type: 'grantDispatch'; consistId: string }
  | { type: 'revokeDispatch'; consistId: string }
  | { type: 'interlockingMode'; mode: 'automatic' | 'manual' }
  | { type: 'blockPostMode'; postId: string; automatic: boolean }
  | {
      type: 'requestLinePermission';
      lineId: string;
      direction: 'inbound' | 'outbound';
    }
  | { type: 'cargo'; consistId: string }
  | {
      type: 'assignTransportWagon';
      transportId: string;
      vehicleId: string;
      amount: number;
    }
  | {
      type: 'assignWagonSource';
      vehicleId: string;
      from: IndustryId;
      to: IndustryId;
      commodity: Commodity;
    }
  | { type: 'releaseWagonAssignment'; orderId: string }
  | { type: 'finishLoading'; orderId: string }
  | { type: 'holdUnloading'; orderId: string; held: boolean }
  | { type: 'cancelTransport'; transportId: string }
  | {
      type: 'requestFreight';
      locomotiveModel?: string;
      stationId?: string;
      drawLocomotive?: boolean;
    }
  | { type: 'assignLocomotive'; service: ServiceId; model: string }
  | {
      type: 'assignTrainFormation';
      service: ServiceId;
      formation: ServiceFormation | null;
    }
  | { type: 'givePrecedence'; service: ServiceId; runId?: string }
  | { type: 'stampTrain'; service: ServiceId; number: number }
  | { type: 'buyVehicle'; model: string; administration?: Railway }
  | { type: 'dispatchShunting'; locomotiveId: string; goal: 'deliver' | 'form' }
  | { type: 'planShunting'; locomotiveId: string; steps: ShuntStep[] }
  | { type: 'startShunting'; locomotiveId: string }
  | { type: 'pauseShunting'; locomotiveId: string }
  | { type: 'cancelShunting'; locomotiveId: string }
  | {
      type: 'handToLineEngine';
      locomotiveId: string;
      vehicleId: string;
      neighbourId: string;
    }
  | {
      type: 'departTransfer';
      consistId: string;
      neighbourId: string;
      formation?: TransferFormationApproval;
    }
  | {
      type: 'confirmTransferFormation';
      locomotiveId: string;
      formation: TransferFormationApproval;
    }
  | {
      type: 'setTransferWagonDestination';
      wagonIds: string[];
      neighbourId: string | null;
    }
  | {
      type: 'requestNeighbourWagons';
      neighbourId: NeighbourWagonRequest['neighbourId'];
      need: WagonNeed;
    }
  | { type: 'expediteCollection' }
  | { type: 'cancelNeighbourWagonRequest'; requestId: string }
  | {
      type: 'requestStockTransfer';
      neighbourId: NeighbourWagonRequest['neighbourId'];
      wagonIds: string[];
    }
  | { type: 'saveTransferDraft'; draft: TransferDraft }
  | { type: 'discardTransferDraft'; locomotiveId: string }
  | { type: 'cancelTransfer'; locomotiveId: string }
  | { type: 'requestRescue'; neighbourId: string }
  | {
      type: 'returnTransfer';
      locomotiveId: string;
      wagonIds: string[];
      formation?: TransferFormationApproval;
    }
  | { type: 'requestPickupWagons'; locomotiveId: string }
  | {
      type: 'buyNeighbourCoal';
      target?: IndustryId;
      locomotiveId: string;
      vehicleId: string;
      amount: number;
    }
  | {
      type: 'passengerSchedule';
      enabled: boolean;
      interval: number;
      locomotiveModel?: string;
    }
  | {
      type: 'throughSchedule';
      service: ThroughServiceId;
      enabled: boolean;
      interval: number;
      locomotiveModel?: string;
    }
  | { type: 'readyFreight'; consistId: string }
  | { type: 'readyPassenger'; consistId: string }
  | { type: 'movementMode'; consistId: string; mode: MovementMode }
  | { type: 'service'; consistId: string; kind: ServiceKind }
  | { type: 'move'; consistId: string; edgeId: string; distance: number }
  | { type: 'stop'; consistId: string }
  | { type: 'reverse'; consistId: string }
  | { type: 'couple'; consistId: string; at?: 'front' | 'rear' }
  | { type: 'split'; consistId: string; after: number }
  | { type: 'attachExpressGoods'; consistId: string }
  | { type: 'switch'; switchId: string }
  | { type: 'signal'; signalId: string; enabled: boolean; hp?: 1 | 2 }
  | { type: 'releaseRoute'; routeId: string }
  | { type: 'planMove'; consistId: string; edgeId: string; distance: number }
  | { type: 'setRoute'; consistId: string }
  | { type: 'startRoute'; routeId: string };
export type WorkerRequest =
  | { type: 'checkpoint'; requestId: number }
  | { type: 'command'; command: Command }
  | { type: 'load'; state: unknown; requestId?: number }
  | {
      type: 'start';
      fixedTimetable: boolean;
      level?: string;
      tutorial?: boolean;
    }
  | { type: 'snapshot' }
  | { type: 'joinLinked'; start: LinkedStart }
  | { type: 'answerLinked'; answer: LinkedAnswer }
  | { type: 'ack' };
export type SnapshotMessage =
  | {
      type: 'update';
      state: Omit<GameState, 'network'>;
      network: Omit<Network, 'edges'>;
      table?: TrackEdge;
    }
  | { type: 'snapshot'; state: GameState; requestId?: number };
export type WorkerResponse =
  | SnapshotMessage
  | { type: 'linked'; info: LinkedInfo }
  | { type: 'error'; message: string; requestId?: number };
export type LeverHover = { kind: 'signal' | 'switch'; id: string } | null;
export type Selection = {
  kind: 'vehicle' | 'track' | 'interlocking' | 'crossing' | 'industry';
  id: string;
} | null;
