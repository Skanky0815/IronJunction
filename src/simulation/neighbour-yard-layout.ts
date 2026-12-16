import type { Commodity } from '../shared/types';

type Role = 'receive' | 'setOut' | 'park' | 'runAround' | 'load' | 'passenger';
export type YardTrack = {
  id: string;
  length: number;
  roles: readonly Role[];
  cargo?: readonly Commodity[];
  via?: 'SpH';
};

const LAYOUTS: Readonly<Record<string, readonly YardTrack[]>> = {
  westhafen: [
    { id: 'G1', length: 280, roles: ['receive'] },
    { id: 'G2', length: 260, roles: ['receive', 'setOut'] },
    { id: 'G3', length: 220, roles: ['setOut', 'park'] },
    { id: 'G4', length: 200, roles: ['park', 'runAround'] },
    { id: 'K1', length: 120, roles: ['load'], cargo: ['Kohle'], via: 'SpH' },
    { id: 'F1', length: 100, roles: ['load'], cargo: ['Seefisch'], via: 'SpH' },
    {
      id: 'F2',
      length: 100,
      roles: ['load'],
      cargo: ['Kartoffeln', 'Getreidesäcke'],
      via: 'SpH',
    },
    {
      id: 'L1',
      length: 120,
      roles: ['load'],
      cargo: ['Stückgut', 'Expressgut', 'Schnittholz', 'Schotter'],
      via: 'SpH',
    },
    { id: 'Z1', length: 80, roles: [], via: 'SpH' },
  ],
  lindenau: [
    { id: 'L1', length: 240, roles: ['receive', 'passenger'] },
    { id: 'L2', length: 220, roles: ['receive', 'setOut'] },
    { id: 'L3', length: 200, roles: ['receive', 'runAround'] },
    { id: 'L4', length: 160, roles: ['setOut', 'park'] },
    {
      id: 'L5',
      length: 120,
      roles: ['setOut', 'load'],
      cargo: ['Kohle', 'Rundholz', 'Schotter'],
    },
  ],
};

export function neighbourYard(neighbourId: string): readonly YardTrack[] {
  return LAYOUTS[neighbourId] ?? [];
}
