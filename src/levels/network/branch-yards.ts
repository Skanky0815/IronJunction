import type { Yard } from './virtual-yards';
import type { Reserve } from './rail-network';

export const branchYards = {
  grossstadt: {
    head: 'Ostkopf',
    tracks: [
      { id: 'G1', length: 320, roles: ['receive'] },
      { id: 'G2', length: 300, roles: ['receive', 'setOut'] },
      { id: 'G3', length: 220, roles: ['park'] },
      { id: 'G4', length: 200, roles: ['runAround', 'setOut'] },
      { id: 'G5', length: 150, roles: ['load'], cargo: ['Stückgut'] },
      { id: 'G6', length: 120, roles: ['load'], cargo: ['Post', 'Expressgut'] },
    ],
  },
  oststadt: {
    head: 'Westkopf',
    tracks: [
      { id: 'O1', length: 250, roles: ['receive'] },
      { id: 'O2', length: 180, roles: ['park', 'runAround', 'setOut'] },
      { id: 'O3', length: 120, roles: ['load'], cargo: ['Ziegel', 'Mehl'] },
    ],
  },
  rosenburg: {
    head: 'Südkopf',
    tracks: [
      { id: 'R1', length: 260, roles: ['passenger'] },
      { id: 'R2', length: 220, roles: ['receive', 'setOut'] },
      {
        id: 'R3',
        length: 120,
        roles: ['park', 'load'],
        cargo: ['Stückgut', 'Expressgut'],
      },
    ],
  },
  kleinwalde: {
    head: 'Westkopf',
    tracks: [
      { id: '1', length: 160, roles: ['receive', 'passenger'] },
      { id: '2', length: 110, roles: ['setOut', 'park', 'runAround'] },
      {
        id: 'Rampe',
        length: 60,
        roles: ['load'],
        cargo: ['Kartoffeln', 'Getreidesäcke'],
      },
      { id: 'Holzplatz', length: 60, roles: ['load'], cargo: ['Rundholz'] },
    ],
  },
  eichenfeld: {
    head: 'Westkopf',
    tracks: [
      { id: 'G2', length: 230, roles: ['receive'] },
      { id: 'G5', length: 180, roles: ['setOut', 'park'] },
      { id: 'G6', length: 160, roles: ['park', 'setOut'] },
      { id: 'L', length: 90, roles: ['load'], cargo: ['Kohle'] },
    ],
  },
} satisfies Record<string, Yard>;
export type BranchId = keyof typeof branchYards;
export const branchStock: Record<BranchId, Reserve[]> = {
  grossstadt: [
    { track: 'G5', key: 'g', number: 60701 },
    { track: 'G6', key: 'g', number: 60702 },
    { track: 'G3', key: 'omk', number: 60703 },
  ],
  oststadt: [
    { track: 'O3', key: 'omk', number: 60801 },
    { track: 'O2', key: 'g', number: 60802 },
  ],
  rosenburg: [
    { track: 'R3', key: 'g', number: 60401 },
    { track: 'R3', key: 'g', number: 60402 },
  ],
  kleinwalde: [
    { track: 'Holzplatz', key: 'smlru', number: 60501 },
    { track: 'Rampe', key: 'g', number: 60502 },
    { track: '2', key: 'omk', number: 60503 },
  ],
  eichenfeld: [
    { track: 'L', key: 'omk', number: 60601 },
    { track: 'G6', key: 'omk', number: 60602 },
  ],
};
