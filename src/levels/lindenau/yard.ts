import type { Yard } from '../network/virtual-yards';
export const yard: Yard = {
  head: 'Westkopf',
  tracks: [
    { id: 'L1', length: 240, roles: ['receive', 'passenger'] },
    { id: 'L2', length: 220, roles: ['receive', 'setOut'] },
    { id: 'L3', length: 120, roles: ['receive', 'runAround'] },
    {
      id: 'L4',
      preferredSetOut: true,
      length: 160,
      roles: ['setOut', 'park'],
    },
    {
      id: 'L5',
      length: 120,
      roles: ['setOut', 'load'],
      cargo: ['Kohle', 'Rundholz', 'Schotter'],
    },
  ],
};
