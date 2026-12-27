import { stationLevels, type LevelData, type StationKey } from '../catalog';
import { connectionForService } from './connections';
import type { Formation } from '../stock';
import type { Commodity } from '../../shared/types';

export type Shipment = {
  from: string;
  commodity: Commodity;
  amount: number;
  wagon: string;
};
export type Side = {
  id: StationKey;
  numberOffset: number;
  shipment?: Shipment;
  extra?: Formation;
};

export type LinkedPair = [Side, Side];

function connects(a: LevelData, b: LevelData) {
  return (['inbound', 'outbound'] as const).every((running) =>
    connectionForService(a.links, { neighbour: b.id }, running, 'freight'),
  );
}

function pairFor(a: LevelData, b: LevelData): LinkedPair {
  return [
    { id: a.id, numberOffset: 0, ...a.linkedStart?.[b.id] },
    { id: b.id, numberOffset: 500, ...b.linkedStart?.[a.id] },
  ];
}

export function linkedPairs(levels: readonly LevelData[] = stationLevels) {
  return levels.flatMap((a, i) =>
    levels
      .slice(i + 1)
      .filter((b) => connects(a, b) && connects(b, a))
      .map((b) => pairFor(a, b)),
  );
}

export function selectPair(id?: string | null, partner?: string | null) {
  const pair = linkedPairs().find(
    (pair) =>
      (!id || pair.some((s) => s.id === id)) &&
      (!partner || pair.some((s) => s.id === partner)),
  );
  if (!pair || (id && id === partner))
    throw Error('Keine gemeinsame Strecke zwischen diesen Bahnhöfen.');
  return pair;
}
