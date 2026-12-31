import type { LevelData } from '../catalog';
import { forestUnits } from '../network/branch-passenger';
import { serviceLines } from '../network/service-lines';
import { lindenauLines } from '../network/timetable';
import { approachSegments } from './plan';
import { composite } from '../../simulation/geometry';

const loop = {
  head: ['head', 21],
  via: 'loop',
  neck: ['line', composite(approachSegments).length - 80],
  unloading: [['junction', 'loading']],
  headSwitches: [
    ['junction', 'loop'],
    ['east', 'loop'],
  ],
  loopSwitches: [],
  returning: [['east', 'platform']],
} as const;

const forest = lindenauLines.forest;
const arrivalSlot =
  forest.first +
  forest.sections[0] +
  120 +
  forest.sections[1] +
  forest.connection.dwell;
const passenger = {
  origin: 'lindenau',
  calls: ['kleinwalde'],
  destination: 'lindenau',
  numberBase: forest.numberBase + 1,
  first: arrivalSlot,
  interval: forest.interval,
  runningTimes: {
    kleinwalde: {
      lindenau: { meters: 9000, seconds: forest.sections[2] - 240 },
    },
  },
} as const;

const turn = {
  kind: 'turn',
  service: 'passenger',
  consist: 'wald',
  track: 'platform',
  dwell: 120,
  slots: 2,
  loop,
  returnAfter: forest.first + forest.interval - arrivalSlot,
} as const;

export function forestTerminal(base: LevelData): LevelData {
  return {
    ...base,
    station: { ...base.station, id: 'kw-wald' },
    timetable: { passenger },
    timing: { direction: 'east', approach: 240, goods: 200 },
    stock: {
      ...base.stock,
      primary: 'wald-lok',
      lines: { passenger: { ...serviceLines.passenger, consistId: 'wald' } },
      trains: [
        {
          id: 'wald',
          position: { edge: 'platform', head: 136, status: 'Waldbahn' },
          units: forestUnits('wald'),
        },
      ],
    },
    duties: [turn],
    freight: { ...base.freight, initial: [] },
    message: 'Kleinwalde · Waldbahn aus Lindenau',
    interlockingMode: 'automatic',
    tutorial: undefined,
  };
}
