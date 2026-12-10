import type { FreightTraffic } from './freight-types';
export type * from './freight-types';
import type { CargoOrder, Economy } from './economy-types';
import type { RadioCall } from './radio-types';
import type { PassengerStop } from './passenger-types';
import type { Ledger } from './ledger-types';
import type { PullOut, ShuntingOrder, ShuntPermit } from './shunting-types';
import type { Transfers } from './transfer-types';

export type * from './economy-types';
export type * from './ledger-types';
export type * from './shunting-types';
export type * from './transfer-types';
export type * from './portal-types';
export type * from './line-types';
import type { LineBlockState } from './line-types';
import type { Portal, TrackLine } from './portal-types';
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
  fouling: number;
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
  slip?: string;
};
export type TrackEdge = {
  id: string;
  name: string;
  from: string;
  to: string;
  geometry: TrackGeometry;
  speedLimit: number;
  shuntOnly?: true;
};
export type TrackPosition = {
  edgeId: string;
  distance: number;
  direction: 1 | -1;
};
export type Switch = {
  hand?: boolean;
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
  form?: 'low' | 'mast';
};
export type Arrival = { direction: 1 | -1; facing: 1 | -1 };
export type Station = {
  id: string;
  name: string;
  trackIds: string[];
  freightTrackIds: string[];
};
export type Network = {
  stations?: Station[];
  nodes: Record<string, TrackNode>;
  edges: Record<string, TrackEdge>;
  switches: Switch[];
  interlockings: Interlocking[];
  turnouts: TurnoutLayout[];
  crossings: TrackCrossing[];
  signals: Signal[];
  stopMarkers: StopMarker[];
  portals: Portal[];
  lines: TrackLine[];
};
export type StopMarker = {
  id: string;
  kind: 'stop' | 'shuntLimit' | 'bufferStop';
  name: string;
  board: boolean;
  position: TrackPosition;
  platform: boolean;
  interlockingId?: string;
  branches?: string[];
  pullOutSignal?: string;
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
  sand: number;
  power: number;
  tractiveEffort: number;
  maxSpeed: number;
  operatingHours: number;
  maintenanceInterval: number;
  maintained: { hours: number; mileage: number };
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
  'S' | 'D' | 'E' | 'P' | 'Msdz' | 'Eg' | 'Dg' | 'Ng' | 'Üb' | 'Lz';
export type TrainRun = { number: number; category: TrainCategory };
export type TrainNumbers = {
  day: number;
  passenger: number;
  freight: number;
  express: number;
  rapid: number;
  goods: number;
  special: number;
};
export type ThroughServiceId = 'express' | 'rapid' | 'goods' | 'special';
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
  stampable: number | null;
  stampPenalty: StampPenalty | null;
};
export type StampPenalty = 'late' | 'forgotten';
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
  quarry?: {
    orderIds: string[];
    index: number;
    phase: 'position' | 'open' | 'load' | 'close';
    elapsed: number;
    stopped: boolean;
    closeGate: number;
  };
  train?: TrainRun;
  journey?: {
    edgeId: string;
    distance: number;
    service?: 'water' | 'coal' | 'repair';
    final?: { edgeId: string; distance: number };
    arrival?: Arrival;
  };
  reverseGoal?: {
    edgeId: string;
    distance: number;
    service?: 'water' | 'coal' | 'repair';
    arrival?: Arrival;
  };
  offstage?: string;
  pullOut?: PullOut;
  signalWait?: { signalId: string; edgeId: string; distance: number };
  waitingFor?: string;
  movementMode: MovementMode;
  service?: {
    kind: ServiceKind;
    remaining: number;
    maintenance?: true;
    coal?: { amount: number; duration: number; delivered: number };
  };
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
  doorHold?: number;
};
export type DomainEvent = {
  id: number;
  time: number;
  message: string;
  kind: 'info' | 'success' | 'warning';
  radio?: RadioCall;
};
export type PassengerTraffic = {
  crossingPartnerVisit?: number;
  stop?: PassengerStop;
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
  | 'leaving'
  | 'arriving'
  | 'boarding'
  | 'departing';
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
  brakemen: string[];
  departAt: number;
};
export type ExpressGoods = {
  vehicleId: string;
  day: number;
  phase: 'announced' | 'aboard' | 'detached' | 'returning';
  detachedVisit: number;
  missed: boolean;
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
export type BlockPostState = { id: string; automatic: boolean };
export type Purchase = {
  id: string;
  model: string;
  serial: number;
  time: number;
  visit: number | null;
  pickup: string | null;
};
export type GameState = {
  passenger?: PassengerTraffic;
  counterPassenger?: PassengerTraffic;
  blockPosts: BlockPostState[];
  lineBlocks: LineBlockState[];
  interlockingMode: 'automatic' | 'manual';
  orders: CargoOrder[];
  economy: Economy;
  ledger: Ledger;
  purchases: Purchase[];
  workshop: { queue: string[] };
  shunting: ShuntingOrder[];
  shuntPermits: ShuntPermit[];
  transfers: Transfers;
  freight?: FreightTraffic;
  express?: ThroughTraffic;
  rapid?: ThroughTraffic;
  goods?: ThroughTraffic;
  special?: ThroughTraffic;
  expressGoods?: ExpressGoods;
  trainNumbers: TrainNumbers;
  timetable: Timetable;
  version: 85;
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
  radioClearedAt: number;
  nextId: number;
};
export type { RadioCall, RadioRole, RadioTarget } from './radio-types';
export type { ShuntPermit } from './shunting-types';
export type { PassengerStop } from './passenger-types';
export type {
  Command,
  WorkerRequest,
  WorkerResponse,
  Selection,
} from './protocol';
