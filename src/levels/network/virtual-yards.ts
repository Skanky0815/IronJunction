import { branchYards } from './branch-yards';
import { stationLevels } from '../catalog';
import type { Commodity } from '../../shared/types';

type Role = 'receive' | 'setOut' | 'park' | 'runAround' | 'load' | 'passenger';
export type YardTrack = {
  id: string;
  length: number;
  roles: readonly Role[];
  cargo?: readonly Commodity[];
  via?: string;
  preferredSetOut?: boolean;
};

export type Yard = {
  tracks: readonly YardTrack[];
  head: string;
  entrances?: Record<string, string>;
  routes?: { from: string; to: string; sections: string[] }[];
};
export function virtualYard(id: string): Yard | undefined {
  if (id === 'grossstadt' || id === 'oststadt') return branchYards[id];
  return stationLevels.find((level) => level.id === id)?.yard;
}
