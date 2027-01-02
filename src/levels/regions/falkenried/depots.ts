import type { DepotConfig } from '../definition';

const local = [
  'grossstadt',
  'westhafen',
  'rosenburg',
  'falkenried',
  'lindenau',
];
function abroad(home: string): DepotConfig {
  return {
    home,
    reserves: [
      {
        model: 'S 10.1',
        task: 'Fernverkehr',
        per: 10,
        groups: [['passenger', [home]]],
      },
      {
        model: 'G 12.1',
        task: 'Einfuhr',
        per: 10,
        groups: [['goods', [home]]],
      },
    ],
  };
}
export const depots: DepotConfig[] = [
  {
    home: 'grossstadt',
    shifts: [
      { role: 'yard', model: 'T 3', task: 'Großstadt', hours: 5 },
      { role: 'yard', model: 'T 3', task: 'Außenstelle Eichenfeld', hours: 2 },
    ],
    reserves: [
      {
        model: 'P 8',
        task: 'Reisezüge Großstadt',
        per: 10,
        groups: [['passenger', ['grossstadt']]],
      },
    ],
  },
  {
    home: 'westhafen',
    shifts: [
      { role: 'yard', model: 'T 16.1', task: 'Hafen und Kai', hours: 6 },
      {
        role: 'yard',
        model: 'T 16.1',
        task: 'Dg zerlegen und Übergaben bilden',
        hours: 3,
        importsOnly: true,
      },
    ],
    reserves: [
      {
        model: 'T 12',
        task: 'Tal- und Waldbahn',
        per: 10,
        groups: [['passenger', ['westhafen', 'rosenburg']]],
      },
      {
        model: 'T 9.3',
        task: 'Übergaben und Zubringer',
        per: 10,
        groups: [['goods', ['westhafen', 'lindenau']]],
      },
    ],
  },
  {
    home: 'rosenburg',
    shifts: [
      { role: 'yard', model: 'T 3', task: 'Rosenburg', hours: 3 },
      { role: 'yard', model: 'T 3', task: 'Außenstelle Oststadt', hours: 2 },
    ],
  },
  {
    home: 'falkenried',
    shifts: [
      {
        role: 'goods',
        model: 'T 3',
        task: 'Holzfahrt · Zuglok und Ortsrangieren',
        to: 'westhafen',
        shuntingMeters: 8000,
      },
      {
        role: 'goods',
        model: 'T 3',
        task: 'Holzfahrt · zweite Lok',
        to: 'westhafen',
        shuntingMeters: 0,
      },
    ],
    reserves: [
      {
        model: 'T 3',
        task: 'Rangieren und Holzfahrt',
        per: 10,
        groups: [
          ['yard', local],
          ['goods', ['falkenried']],
        ],
      },
    ],
  },
  { home: 'lindenau' },
  abroad('Westmark'),
  abroad('Ostheide'),
];
