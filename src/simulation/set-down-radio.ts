import type { Consist, GameState } from '../shared/types';
import { driverCall, radio, voiced } from './radio';
import { stationOf } from './station-arrival';
import { occupancy } from './track';
import { trainLabel } from './train-numbers';

type Kind = 'wagons' | 'express';

function standingTrack(s: GameState, wagonIds: string[]) {
  const edges = new Set(
    occupancy(s)
      .filter((o) => wagonIds.includes(o.vehicleId))
      .map((o) => o.edgeId),
  );
  const [edge] = edges;
  if (edges.size !== 1 || !stationOf(s.network).trackIds.includes(edge))
    return '';
  return s.network.edges[edge].name.split(' · ')[0];
}

function plain(kind: Kind, train: string, count: number, track: string) {
  const where = track ? ` auf ${track}` : '';
  return kind === 'express'
    ? `Hier ${train}. Der Expressgutwagen steht${where}.`
    : `Hier ${train}. ${count} Wagen${where} abgesetzt.`;
}

export function reportSetDown(
  s: GameState,
  c: Consist,
  wagonIds: string[],
  kind: Kind,
) {
  const train = trainLabel(c.train);
  const track = standingTrack(s, wagonIds);
  const count = String(wagonIds.length);
  radio(
    s,
    voiced(driverCall(s, c), 'wagons-set-down', { train, count, track, kind }),
    plain(kind, train, wagonIds.length, track),
    'success',
  );
}
