import type { Yard } from '../network/virtual-yards';
export const yard: Yard = {
  head: 'Westkopf',
  tracks: [
    { id: 'L1', length: 205, roles: ['receive', 'passenger'] },
    { id: 'L2', length: 202, roles: ['receive', 'setOut'] },
    { id: 'L3', length: 82, roles: ['receive', 'runAround'] },
    {
      id: 'L4',
      preferredSetOut: true,
      length: 142,
      roles: ['setOut', 'park'],
    },
    {
      id: 'L5',
      length: 143,
      roles: ['setOut', 'load'],
      cargo: ['Kohle', 'Rundholz', 'Schotter'],
    },
  ],
};
