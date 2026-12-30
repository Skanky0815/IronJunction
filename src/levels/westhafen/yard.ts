import type { Yard } from '../network/virtual-yards';
export const yard: Yard = {
  head: 'Westkopf',
  entrances: { Go: 'Ostkopf', Gw: 'Westkopf' },
  routes: [{ from: 'K1', to: 'F1', sections: ['SpKai', 'Z1'] }],
  tracks: [
    { id: 'G1', length: 280, roles: ['receive'] },
    { id: 'G2', length: 260, roles: ['receive', 'setOut'] },
    { id: 'G3', length: 220, roles: ['setOut', 'park'] },
    { id: 'G4', length: 200, roles: ['park', 'runAround'] },
    {
      id: 'K1',
      length: 120,
      roles: ['load'],
      cargo: ['Kohle'],
      via: 'SpKai',
    },
    {
      id: 'F1',
      length: 100,
      roles: ['load'],
      cargo: ['Seefisch'],
      via: 'SpKai',
    },
    {
      id: 'F2',
      length: 100,
      roles: ['load'],
      cargo: ['Kartoffeln', 'Getreidesäcke'],
      via: 'SpKai',
    },
    {
      id: 'L1',
      length: 120,
      roles: ['load'],
      cargo: ['Stückgut', 'Expressgut', 'Schnittholz', 'Schotter'],
      via: 'SpKai',
    },
    { id: 'Z1', length: 80, roles: [], via: 'SpKai' },
  ],
};

export const neighbour = {
  tracks: 3,
  dwell: 480,
  reserves: {
    falkenried: [
      { track: 'F1', key: 'nm', number: 60201 },
      { track: 'G4', key: 'ssml', number: 60202 },
      { track: 'G4', key: 'omk', number: 60203 },
    ],
  },
} as const;
