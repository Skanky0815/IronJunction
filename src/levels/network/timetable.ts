import type { StationKey } from '../../shared/district';
import type { NeighbourId } from './rail-network';
import { LINE_SLOTS } from './line-slots';

export type LineId = keyof typeof LINE_SLOTS;
export type Route = {
  origin: NeighbourId;
  calls: readonly StationKey[];
  destination: NeighbourId;
  reference?: StationKey;
  sections?: readonly number[];
  connection?: {
    station: StationKey;
    feeder: string;
    slotOffset: number;
    dwell: number;
    transfer: number;
    maxWait: number;
  };
  runningTimes?: Partial<
    Record<
      StationKey,
      Partial<Record<NeighbourId, { meters: number; seconds: number }>>
    >
  >;
  numberBase?: number;
  demand?: { lead: number; separation: number; minimumWagons: number };
  minimumDwell?: number;
  reliefs?: readonly string[];
  startDelay?: number;
  partnerInterval?: { end: 'origin' | 'destination'; seconds: number };
  variable?: {
    lead: number;
    spread: number;
    seed: string;
    restart: number;
    reserved?: readonly { from: number; until: number }[];
  };
  interval: number;
  first: number | null;
};
export type TimedRoute = Route & {
  first: number;
  numberBase: number;
  variable?: never;
};
export type ManualRoute = Omit<Route, 'interval' | 'first'> & {
  arrival: number;
  departure: number;
};
export type NetworkTimetable = Partial<Record<LineId, Route>> & {
  manual?: ManualRoute;
  named?: Readonly<Record<string, TimedRoute>>;
};

export function adjacentStops(route: Route | ManualRoute, station: StationKey) {
  const index = route.calls.indexOf(station);
  if (index < 0 || route.calls.lastIndexOf(station) !== index)
    throw Error('Ungültiger Halt im Netzfahrplan: ' + station);
  return {
    previous: route.calls[index - 1] ?? route.origin,
    next: route.calls[index + 1] ?? route.destination,
  };
}

export const lindenauLines = {
  valley: {
    origin: 'grossstadt',
    calls: ['rosenburg', 'lindenau'],
    sections: [660, 510, 720],
    destination: 'falkenried',
    first: 8 * 3600 + 120,
    interval: 3600,
    numberBase: 1200,
  },
  forest: {
    origin: 'grossstadt',
    calls: ['rosenburg', 'lindenau'],
    sections: [660, 510, 810],
    destination: 'kleinwalde',
    first: 8 * 3600 + 38 * 60,
    connection: {
      station: 'lindenau',
      feeder: 'Talbahn',
      slotOffset: 24 * 60,
      dwell: 17 * 60 + 30,
      transfer: 90,
      maxWait: 5 * 60,
    },
    interval: 3600,
    numberBase: 1400,
  },
} as const satisfies Record<string, Route>;

const branch = {
  origin: 'lindenau',
  calls: ['falkenried', 'westhafen'],
} as const;
const passenger = {
  ...branch,
  destination: 'falkenried',
  ...LINE_SLOTS.passenger,
  reliefs: ['II'],
  minimumDwell: 60,
} as const;
export const freightDemand = { lead: 300, separation: 240, minimumWagons: 1 };
const goods = {
  ...branch,
  destination: 'grossstadt',
  ...LINE_SLOTS.goods,
  demand: freightDemand,
  runningTimes: { falkenried: { lindenau: { meters: 9000, seconds: 1057 } } },
} as const;
const eastern = {
  origin: 'lindenau',
  calls: ['falkenried'],
  destination: 'westhafen',
} as const;
const main = {
  origin: 'rosenburg',
  calls: ['westhafen'],
  destination: 'grossstadt',
} as const;

export const easternTimetable = {
  passenger,
  goods,
  express: {
    ...eastern,
    ...LINE_SLOTS.express,
    interval: LINE_SLOTS.express.interval + 20 * 60,
    partnerInterval: {
      end: 'destination',
      seconds: LINE_SLOTS.express.interval + 5 * 60,
    },
  },
  rapid: { ...eastern, ...LINE_SLOTS.rapid },
  special: {
    ...eastern,
    ...LINE_SLOTS.special,
    variable: {
      ...LINE_SLOTS.special.variable,
      reserved: [{ from: 18 * 3600 + 15 * 60, until: 19 * 3600 + 35 * 60 }],
    },
  },
} satisfies NetworkTimetable;
const trunk = {
  origin: 'oststadt',
  calls: ['rosenburg', 'westhafen'],
  reference: 'westhafen',
  destination: 'grossstadt',
} as const;
export const regionalExpressSeconds = {
  west: [505, 640, 630],
  east: [500, 645, 570],
} as const;
export const harbourTimetable = {
  passenger,
  goods,
  express: { ...trunk, ...LINE_SLOTS.express, numberBase: 200 },
  rapid: { ...trunk, ...LINE_SLOTS.rapid, numberBase: 50 },
  special: { ...main, ...LINE_SLOTS.special, numberBase: 30200 },
} satisfies NetworkTimetable;
export const localMixed = {
  origin: 'lindenau',
  calls: ['kleinwalde'],
  destination: 'lindenau',
  arrival: 8 * 3600 + 180,
  departure: 8 * 3600 + 1800,
} as const;

export function dispatchDuties(
  table: Partial<Record<LineId, Route>>,
  direction: 'westbound' | 'eastbound',
) {
  return (Object.keys(LINE_SLOTS) as LineId[])
    .filter((service) => table[service])
    .map((service) => ({ kind: 'dispatch' as const, service, direction }));
}
