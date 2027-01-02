import { serviceLines } from './network/service-lines';
import type { ServiceLine } from '../simulation/train-services';
import type { ThroughTrain } from './network/through-trains';
import type {
  ServiceId,
  ThroughServiceId,
  MovementMode,
} from '../shared/types';
import type { Railway } from '../shared/railways';

export type VehicleSpec = { id: string; number: string; condition?: number } & (
  | { engine: string; fill?: number }
  | {
      wagon: string;
      administration?: Railway;
      brakeCab?: boolean;
      load?: number;
      cargo?: string;
      capacity?: number;
      facing?: 1 | -1;
    }
);
export type Position = { edge: string; status: string; direction?: 1 | -1 } & (
  { head: number } | { fromEnd: number } | { marker: string }
);
export type Formation = {
  id: string;
  position: Position;
  fixedPosition?: Position;
  optionalInSave?: true;
  mode?: MovementMode;
  units: VehicleSpec[];
};
export type CoachPlan = {
  baggage: Extract<VehicleSpec, { wagon: string }>;
  order: Extract<VehicleSpec, { wagon: string }>[];
  prefix: string;
  serial: number;
  baggageNumber: string;
  owner: string;
  load: number;
  capacity: number;
};
export type TransferFleet = {
  baggage: { id: string; model: string; number: string };
  owner: string;
  prefix: string;
  serial: number;
  pickupSerial: number;
  maxWagons: number;
};
export type StockPlan = {
  passenger?: CoachPlan;
  transfer?: TransferFleet;

  primary: string;
  through: Partial<Record<ThroughServiceId, ThroughTrain>>;
  lines: Partial<Record<ServiceId, ServiceLine>>;
  passengerDestination?: string;
  trains: Formation[];
  platforms: (
    { track: string; overhang: number } | { strip: string } | { length: number }
  )[];
  serviceCondition: number;
  coachCondition: number;
};
const passenger = serviceLines.passenger.locomotive;
export const passengerEngine = {
  id: passenger.id,
  engine: passenger.model,
  number: passenger.number,
};
const coachDefaults = {
  prefix: 'personenwagen',
  serial: 32101,
  baggageNumber: 'Essen 3786',
  load: 3,
  capacity: 6,
};
export const baggage: VehicleSpec = {
  id: 'gepaeckwagen-1',
  wagon: 'pw3',
  number: 'Pw3 · ' + coachDefaults.baggageNumber,
  facing: -1,
  load: 2,
  cargo: 'Gepäck',
};
export const coaches: CoachPlan['order'] = ['b3', 'c3', 'd3', 'c3'].map(
  (wagon, i) => ({
    id: coachDefaults.prefix + '-' + (i + 1),
    wagon,
    number: wagon.toUpperCase() + ' ' + (coachDefaults.serial + i),
    brakeCab: true,
    capacity: coachDefaults.capacity,
    load: coachDefaults.load,
    cargo: 'Reisende',
  }),
);
export const passengerOrder = [coaches[0], coaches[1], coaches[3], coaches[2]];

export const passengerSet: CoachPlan = {
  baggage,
  order: passengerOrder,
  ...coachDefaults,
  owner: serviceLines.passenger.owner,
};
export const transferSet: TransferFleet = {
  baggage: { id: 'uebergabe-pw', model: 'pw', number: 'Pw · Halle 4095' },
  owner: serviceLines.freight.owner,
  prefix: 'zug',
  serial: 52100,
  pickupSerial: 60000,
  maxWagons: 32,
};

export function localPassenger(
  { consist, track, head }: { consist: string; track: string; head: number },
  i: number,
): Formation {
  return {
    id: consist,
    position: { edge: track, head, status: 'Bereit' },
    mode: 'train',
    units: [
      {
        ...passengerEngine,
        id: consist + '-lok',
        number: 'T 11 · ' + (7501 + i),
      },
      ...coaches.slice(0, 3).map((w, j) => ({
        ...w,
        id: consist + j,
        number: w.number.split(' ')[0] + ' ' + (51001 + 10 * i + j),
      })),
    ],
  };
}
