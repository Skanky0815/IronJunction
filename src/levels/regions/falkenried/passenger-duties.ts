import { viaHarbour, harbourPassenger } from './district-links';
import type { PLACES } from './places';

type Place = keyof typeof PLACES | 'Westmark' | 'Ostheide';
const trunk = ['Westmark', ...viaHarbour, 'oststadt', 'Ostheide'] as const;
const { city, junction } = harbourPassenger;

export const passengerLines = {
  tal: [
    ['westhafen', 'falkenried', 'lindenau'],
    [480, 840],
  ],
  stich: [['grossstadt', 'eichenfeld'], [1100]],
  durch: [
    [...viaHarbour, 'lindenau', 'falkenried'],
    [city, junction, 510, 690],
  ],
  waldLang: [
    [...viaHarbour, 'lindenau', 'kleinwalde'],
    [city, junction, 510, 810],
  ],
  wald: [
    ['rosenburg', 'lindenau', 'kleinwalde'],
    [510, 810],
  ],
  haupt: [
    [...viaHarbour, 'oststadt'],
    [city, junction, 360],
  ],
  s: [trunk, [240, 240, 240, 240, 300]],
  d: [trunk, [300, 300, 300, 300, 360]],
} as const satisfies Record<
  string,
  readonly [readonly Place[], readonly number[]]
>;

export type DutyPlan = {
  line: keyof typeof passengerLines;
  engine: string;
  cars: string[];
  pairs: [number, string, string][];
  fromEast?: boolean;
};

export const passengerDuties: DutyPlan[] = [
  {
    line: 'tal',
    engine: 't11',
    cars: ['pw3', 'b3', 'c3', 'c3', 'd3'],
    pairs: [
      [803, '08:56', '09:52'],
      [811, '10:40', '11:20'],
      [813, '12:50', '13:30'],
      [815, '15:05', '15:43'],
      [817, '19:20', '20:00'],
    ],
  },
  {
    line: 'tal',
    engine: 't12',
    cars: ['pw3', 'bc3', 'c3', 'c3', 'c3', 'd3', 'd3'],
    pairs: [
      [805, '08:28', '09:21'],
      [807, '16:08', '16:48'],
      [809, '18:10', '18:50'],
    ],
  },
  {
    line: 'stich',
    engine: 't91',
    cars: ['prPwi99', 'prBCi86', 'prCi86', 'prCi86b', 'prDi86'],
    pairs: [
      [1002, '08:15', '08:48'],
      [1014, '11:50', '12:24'],
      [1016, '19:10', '19:44'],
    ],
  },
  {
    line: 'stich',
    engine: 't52',
    cars: ['prBC91Car', 'prC91', 'prC91'],
    pairs: [
      [1004, '09:20', '09:53'],
      [1006, '13:30', '14:03'],
      [1008, '17:20', '17:53'],
    ],
  },
  {
    line: 'stich',
    engine: 't11',
    cars: ['pw3', 'b3', 'c3', 'c3', 'd3', 'd3'],
    pairs: [
      [1010, '10:25', '10:59'],
      [1012, '16:10', '16:44'],
    ],
  },
  {
    line: 'durch',
    engine: 'p42',
    cars: ['pw3', 'bc3', 'c3', 'c3', 'd3', 'd3'],
    pairs: [
      [1202, '08:00', '08:53'],
      [1208, '11:53', '12:47'],
      [1210, '18:12', '19:17'],
    ],
  },
  {
    line: 'durch',
    engine: 'p8',
    cars: ['pw4', 'abc4', 'cc', 'c3', 'c3', 'd3'],
    pairs: [
      [1204, '09:11', '10:09'],
      [1206, '16:10', '17:19'],
    ],
  },
  {
    line: 'waldLang',
    engine: 't93',
    cars: ['prPwi99', 'prBCi86', 'prCi86', 'prDi86'],
    pairs: [
      [1402, '08:36', '09:45'],
      [1404, '16:50', '17:54'],
    ],
  },
  {
    line: 'wald',
    engine: 't8',
    cars: ['prBCi91', 'prCi91', 'prDi91'],
    pairs: [
      [1406, '08:25', '10:17'],
      [1408, '11:20', '12:02'],
      [1410, '13:53', '14:35'],
      [1412, '19:02', '19:44'],
    ],
  },
  {
    line: 'haupt',
    engine: 't18',
    cars: ['pw4', 'abc4', 'cc', 'cc', 'cc', 'pwpost'],
    pairs: [
      [1802, '08:17', '08:55'],
      [1804, '11:27', '12:05'],
      [1806, '15:00', '15:38'],
      [1808, '19:05', '19:43'],
    ],
  },
  {
    line: 'haupt',
    engine: 'p8',
    cars: ['pw4', 'ab4', 'bcc07', 'cc04', 'cc06', 'cc12', 'post'],
    pairs: [
      [1810, '10:00', '10:40'],
      [1812, '13:15', '13:55'],
      [1814, '16:35', '17:15'],
    ],
  },
  {
    line: 'haupt',
    engine: 't12',
    cars: ['pw3', 'b3', 'c3', 'c3', 'c3', 'd3', 'd3'],
    pairs: [
      [1816, '09:04', '09:50'],
      [1818, '17:30', '18:05'],
    ],
  },
  {
    line: 's',
    engine: 's101',
    cars: ['pw4u', 'c4u', 'c4u', 'bc4u', 'ab4u', 'b4u', 'bc4u', 'c4u'],
    pairs: [[51, '09:20', '11:30']],
  },
  {
    line: 's',
    engine: 's36',
    fromEast: true,
    cars: ['bay06', 'bay11', 'bay11', 'bay01', 'wl6u', 'bc4u', 'c4u'],
    pairs: [[53, '16:25', '18:54']],
  },
  {
    line: 'd',
    engine: 's9',
    cars: ['pw4', 'abc4', 'cc', 'cc', 'cc', 'pwpost'],
    pairs: [[201, '08:23', '10:40']],
  },
  {
    line: 'd',
    engine: 'xviiih',
    fromEast: true,
    cars: ['sax241a', 'saxC13', 'saxBC97', 'ab4u', 'bc4u', 'c4u'],
    pairs: [[203, '11:41', '13:59']],
  },
  {
    line: 'd',
    engine: 's6',
    cars: ['pw4u', 'c4u', 'saxC13', 'bc4u', 'bay01', 'c4u', 'post4u'],
    pairs: [[205, '14:30', '16:36']],
  },
  {
    line: 'd',
    engine: 'p42o',
    cars: ['old90', 'old91'],
    pairs: [[209, '12:28', '15:55']],
  },

  {
    line: 'd',
    engine: 'p8',
    fromEast: true,
    cars: ['pw4', 'bay11', 'bay01', 'saxC13', 'cc', 'pwpost'],
    pairs: [[207, '17:44', '20:03']],
  },
];
