import type { Consist, GameState } from '../../src/shared/types';
import { locate } from '../../src/simulation/track';
import type { Player } from './player';

const LIMIT = 3 * 3600;

export type Standstill = Map<string, { place: string; since: number }>;

const place = (c: Consist) => `${c.id} ${c.path.at(-1)!.edgeId} ${c.head}`;

function scheduled(s: GameState, p: Player) {
  return s.consists.filter(
    (c) =>
      !c.offstage &&
      !c.vehicleIds.includes(p.locomotiveId) &&
      c.vehicleIds.some((id) => s.vehicles[id].kind === 'locomotive'),
  );
}

export function stuckTrains(s: GameState, p: Player, known: Standstill) {
  const trains = scheduled(s, p);
  for (const id of known.keys())
    if (!trains.some((c) => c.id === id)) known.delete(id);
  return trains.flatMap((c) => {
    const before = known.get(c.id);
    if (before?.place !== place(c)) {
      known.set(c.id, { place: place(c), since: s.time });
      return [];
    }
    if (s.time - before.since < LIMIT) return [];
    return [`Zug ${c.id} steht seit über drei Stunden fest: ${c.status}`];
  });
}

export function positions(s: GameState) {
  return s.consists
    .filter((c) => !c.offstage)
    .map((c) => {
      const { edgeId, distance } = locate(s.network, c.path, c.head);
      const cars = c.vehicleIds.join(', ');
      return `${edgeId} ${distance.toFixed(0)} m: ${cars} (${c.status})`;
    });
}
