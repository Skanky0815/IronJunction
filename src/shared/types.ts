import type { CargoOrder, Economy } from './economy-types';

export type * from './economy-types';
export type * from './portal-types';
import type { Portal } from './portal-types';
export type Point = { x: number; y: number };
export type TrackNode = { id: string; point: Point };
export type Cubic = [Point, Point, Point, Point];
export type CurveSample = { segment: number; t: number; distance: number };
export type TrackGeometry = {
  segments: Cubic[];
  samples: CurveSample[];
  length: number;
  minRadius: number | null;
};
export type TurnoutLayout = {
  switchId: string;
  tongueLength: number;
  frog: Point;
  frogDistances: [number, number];
  side: 1 | -1;
  clearance: Record<string, number>;
};
export type CrossingMember = {
  edgeId: string;
  distance: number;
  low: number;
  high: number;
  angle: number;
};
export type TrackCrossing = {
  id: string;
  name: string;
  point: Point;
  members: [CrossingMember, CrossingMember];
};
export type TrackEdge = {
  id: string;
  name: string;
  from: string;
  to: string;
  geometry: TrackGeometry;
  speedLimit: number;
};
export type TrackPosition = {
  edgeId: string;
  distance: number;
  direction: 1 | -1;
};
export type Switch = {
  id: string;
  nodeId: string;
  stem: string;
  branches: [string, string];
  active: string;
};
export type Interlocking = {
  id: string;
  name: string;
  point: Point;
  switchIds: string[];
};
export type Signal = {
  id: string;
  name: string;
  kind: 'semaphore' | 'ground' | 'distant';
  distantFor?: string;
  trainControlledBy?: string;
  position: TrackPosition;
  interlockingId: string;
  enabled: boolean;
  groupEdges?: string[];
  arms?: 1 | 2;
  blockPost?: string;
};
export type Network = {
  nodes: Record<string, TrackNode>;
  edges: Record<string, TrackEdge>;
  switches: Switch[];
  interlockings: Interlocking[];
  turnouts: TurnoutLayout[];
  crossings: TrackCrossing[];
  signals: Signal[];
  stopMarkers: StopMarker[];
  portals: Portal[];
};
export type StopMarker = {
  id: string;
  kind: 'stop' | 'shuntLimit' | 'bufferStop';
  name: string;
  board: boolean;
  position: TrackPosition;
};
export type Leg = { edgeId: string; direction: 1 | -1 };
export type Vehicle = {
  id: string;
  number: string;
  kind: 'locomotive' | 'wagon' | 'coach';
  model: string;
  length: number;
  weight: number;
  load: number;
  capacity: number;
  cargo: string;
  condition: number;
  mileage: number;
  fuel: number;
  water: number;
  power: number;
  tractiveEffort: number;
  maxSpeed: number;
  operatingHours: number;
  maintenanceInterval: number;
  purchaseCost: number;
  operatingCost: number;
  owner: string;
  destination: string | null;
  orderId: string | null;
  facing: 1 | -1;
  brakeCab: boolean;
  livery: string;
  weathering: number;
};
export type MovementMode = 'shunt' | 'train';
export type TrainCategory =
  'D' | 'E' | 'P' | 'Msdz' | 'Eg' | 'Dg' | 'Ng' | 'Üb' | 'Lz';
export type TrainRun = { number: number; category: TrainCategory };
export type TrainNumbers = {
  day: number;
  passenger: number;
  freight: number;
  express: number;
  goods: number;
  special: number;
};
export type ThroughServiceId = 'express' | 'goods' | 'special';
export type ServiceId = 'passenger' | 'freight' | ThroughServiceId;
export type TimetableEntry = {
  service: ServiceId;
  number: number;
  category: TrainCategory;
  plannedArrival: number | null;
  plannedDeparture: number | null;
  arrival: number | null;
  departure: number | null;
  stamped: number | null;
};
export type Timetable = {
  entries: TimetableEntry[];
  precedence: ServiceId | null;
};
export type ServiceKind = 'coal' | 'water' | 'repair';
export type StopReason = 'destination' | 'occupied' | 'manual' | 'signal';
export type ReservationSection = {
  edgeId: string;
  legIndex: number;
  low: number;
  high: number;
  releaseAt: number;
};
export type SwitchLock = {
  switchId: string;
  branch: string;
  releaseAt: number;
};
export type RouteReservation = {
  released: boolean;
  mode: MovementMode;
  phase: 'set' | 'active' | 'held';
  id: string;
  consistId: string;
  start: number;
  headAtStart: number;
  end: number;
  sections: ReservationSection[];
  switches: SwitchLock[];
  crossings: { crossingId: string; releaseAt: number }[];
  signals: { signalId: string; passAt: number; releaseAt: number }[];
  flankSwitches: { switchId: string; branch: string; releaseAt: number }[];
  flankSignals: { signalId: string; releaseAt: number }[];
};
export type Consist = {
  train?: TrainRun;
  journey?: { edgeId: string; distance: number };
  reverseGoal?: { edgeId: string; distance: number };
  offstage?: 'east' | 'west';
  signalWait?: { signalId: string; edgeId: string; distance: number };
  movementMode: MovementMode;
  service?: { kind: ServiceKind; remaining: number };
  id: string;
  vehicleIds: string[];
  path: Leg[];
  head: number;
  target: number | null;
  speed: number;
  status: string;
  acceleration: number;
  stopReason: StopReason;
  plan?: { edgeId: string; distance: number };
};
export type DomainEvent = {
  id: number;
  time: number;
  message: string;
  kind: 'info' | 'success' | 'warning';
};
export type FreightPhase =
  | 'scheduled'
  | 'requested'
  | 'approaching'
  | 'atSignal'
  | 'arriving'
  | 'clearingWest'
  | 'returnEast'
  | 'waiting'
  | 'collecting'
  | 'departing'
  | 'complete';
export type FreightTraffic = {
  enabled: boolean;
  interval: number;
  nextDue: number;
  availableAt: number;
  visit: number;
  history: {
    visit: number;
    incomingIds: string[];
    outboundIds: string[];
    departedAt: number;
  }[];
  phase: FreightPhase;
  consistId: string;
  locomotiveId: string;
  incomingIds: string[];
  cooldown: number;
  waitReason: string;
  outboundConsistId?: string;
  outboundIds?: string[];
  outboundEdge?: string;
};
export type PassengerTraffic = {
  enabled: boolean;
  interval: number;
  nextDue: number;
  availableAt: number;
  visit: number;
  completedVisits: number;
  stops: number;
  direction: 'westbound' | 'eastbound';
  phase:
    | 'scheduled'
    | 'approaching'
    | 'atSignal'
    | 'arriving'
    | 'boarding'
    | 'departing';
  consistId: string;
  locomotiveId: string;
  dwellRemaining: number;
  cooldown: number;
  waitReason: string;
};
export type ThroughPhase =
  | 'scheduled'
  | 'approaching'
  | 'atSignal'
  | 'passing'
  | 'entering'
  | 'overtaking'
  | 'leaving';
export type ThroughTraffic = {
  enabled: boolean;
  interval: number;
  nextDue: number;
  availableAt: number;
  visit: number;
  completedVisits: number;
  overtakes: number;
  direction: 'westbound' | 'eastbound';
  phase: ThroughPhase;
  siding: string | null;
  awaitVisit: number;
  awaitService: ThroughServiceId | null;
  consistId: string;
  locomotiveId: string;
  cooldown: number;
  waitReason: string;
};
export type PreparedRoute = {
  id: string;
  signalId: string;
  edgeId: string;
  distance: number;
  path: Leg[];
  reservation: RouteReservation;
  usedBy?: string;
};
export type LineBlockState = {
  id: 'west' | 'east';
  direction: 'inbound' | 'outbound';
  returning: { consistId: string; releaseAt: number } | null;
  accepted: string[];
  arrivals: { label: string; until: number }[];
};
export type BlockPostState = { id: string; automatic: boolean };
export type GameState = {
  passenger?: PassengerTraffic;
  blockPosts: BlockPostState[];
  lineBlocks: LineBlockState[];
  interlockingMode: 'automatic' | 'manual';
  orders: CargoOrder[];
  economy: Economy;
  freight?: FreightTraffic;
  express?: ThroughTraffic;
  goods?: ThroughTraffic;
  special?: ThroughTraffic;
  trainNumbers: TrainNumbers;
  timetable: Timetable;
  version: 35;
  preparedRoutes: PreparedRoute[];
  seed: number;
  time: number;
  speed: number;
  paused: boolean;
  network: Network;
  vehicles: Record<string, Vehicle>;
  consists: Consist[];
  reservations: RouteReservation[];
  events: DomainEvent[];
  nextId: number;
};
export type Command =
  | { type: 'driveToWaterCrane'; vehicleId: string; craneId: string }
  | { type: 'lockDetectedRoute'; signalId: string; expectedEdgeId?: string }
  | { type: 'driveTo'; consistId: string; edgeId: string; distance: number }
  | { type: 'prepareRoute'; signalId: string; edgeId: string; distance: number }
  | { type: 'releasePreparedRoute'; routeId: string }
  | { type: 'speed'; speed: number }
  | { type: 'pause' }
  | { type: 'interlockingMode'; mode: 'automatic' | 'manual' }
  | { type: 'blockPostMode'; postId: string; automatic: boolean }
  | {
      type: 'requestLinePermission';
      lineId: 'west' | 'east';
      direction: 'inbound' | 'outbound';
    }
  | { type: 'cargo'; consistId: string }
  | { type: 'cancelTransport'; transportId: string }
  | { type: 'requestFreight'; locomotiveModel?: string }
  | { type: 'assignLocomotive'; service: ServiceId; model: string }
  | { type: 'givePrecedence'; service: ServiceId }
  | { type: 'stampTrain'; service: ServiceId; number: number }
  | { type: 'freightSchedule'; enabled: boolean; interval: number }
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
  | { type: 'movementMode'; consistId: string; mode: MovementMode }
  | { type: 'service'; consistId: string; kind: ServiceKind }
  | { type: 'move'; consistId: string; edgeId: string; distance: number }
  | { type: 'stop'; consistId: string }
  | { type: 'reverse'; consistId: string }
  | { type: 'couple'; consistId: string }
  | { type: 'split'; consistId: string; after: number }
  | { type: 'switch'; switchId: string }
  | { type: 'signal'; signalId: string; enabled: boolean }
  | { type: 'releaseRoute'; routeId: string }
  | { type: 'planMove'; consistId: string; edgeId: string; distance: number }
  | { type: 'setRoute'; consistId: string }
  | { type: 'startRoute'; routeId: string };
export type WorkerRequest =
  | { type: 'command'; command: Command }
  | { type: 'load'; state: unknown }
  | { type: 'start'; fixedTimetable: boolean }
  | { type: 'snapshot' };
export type WorkerResponse =
  { type: 'snapshot'; state: GameState } | { type: 'error'; message: string };
export type Selection = {
  kind:
    | 'vehicle'
    | 'track'
    | 'switch'
    | 'interlocking'
    | 'crossing'
    | 'signal'
    | 'industry';
  id: string;
} | null;
