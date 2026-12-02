import type { Consist, GameState } from '../shared/types';
import { occupancy } from './track';

type Move = { passes: string[]; stand: string[] };
export type Itinerary = { moves: Move[]; index: number; current: string[] };

const LINE_EAST = ['approachEast', 'east'];
const TO_EAST = ['g1', 'de', 'ef', 'east', 'approachEast'];

const passengerWest: Move[] = [
  { passes: LINE_EAST, stand: ['east'] },
  { passes: ['east', 'ef', 'de', 'g1'], stand: ['g1'] },
  { passes: ['g1', 'west', 'lead'], stand: [] },
];
const passengerEast: Move[] = [
  { passes: ['lead'], stand: ['lead'] },
  { passes: ['lead', 'west', 'g1'], stand: ['g1'] },
  { passes: TO_EAST, stand: [] },
];
const freightInbound: Move[] = [
  { passes: LINE_EAST, stand: ['east'] },
  { passes: ['east', 'ef', 'de', 'cd2', 'cd', 'g4'], stand: ['g4'] },
  { passes: ['g4', 'ab2', 'ab', 'west'], stand: ['west'] },
  { passes: ['west', 'g1'], stand: ['g1'] },
  { passes: TO_EAST, stand: [] },
];
function freightCollect(track: string): Move[] {
  const harp = ['de', 'cd2', 'cd'];
  return [
    { passes: [...LINE_EAST, 'ef', ...harp, track], stand: [track] },
    { passes: [track, ...harp, 'ef', ...LINE_EAST], stand: [] },
  ];
}

function standing(s: GameState, c: Consist) {
  if (c.offstage) return [];
  return [
    ...new Set(
      occupancy(s)
        .filter((o) => o.consistId === c.id)
        .map((o) => o.edgeId),
    ),
  ];
}

const passengerIndex = {
  scheduled: 0,
  approaching: 0,
  atSignal: 1,
  arriving: 1,
  boarding: 2,
  departing: 2,
};

function passengerItinerary(s: GameState, c: Consist): Itinerary {
  const p = s.passenger!;
  return {
    moves: p.direction === 'westbound' ? passengerWest : passengerEast,
    index: passengerIndex[p.phase],
    current: standing(s, c),
  };
}

function freightInboundIndex(phase: string, current: string[]) {
  if (['scheduled', 'requested', 'approaching'].includes(phase)) return 0;
  if (['atSignal', 'arriving'].includes(phase)) return 1;
  if (phase === 'clearingWest') return 2;
  if (current.includes('west')) return 3;
  return current.some((edge) => TO_EAST.includes(edge)) ? 4 : 3;
}

function freightItinerary(s: GameState, c: Consist): Itinerary | null {
  const f = s.freight!;
  const current = standing(s, c);
  if (['collecting', 'departing'].includes(f.phase))
    return {
      moves: freightCollect(f.outboundEdge ?? 'g4'),
      index: f.phase === 'collecting' ? 0 : 1,
      current,
    };
  if (['waiting', 'complete'].includes(f.phase)) return null;
  return {
    moves: freightInbound,
    index: freightInboundIndex(f.phase, current),
    current,
  };
}

export function itinerary(s: GameState, c: Consist): Itinerary | null {
  if (c.id === s.passenger?.consistId) return passengerItinerary(s, c);
  if (c.id === s.freight?.consistId) return freightItinerary(s, c);
  return null;
}

function standOf(t: Itinerary, i: number) {
  if (i === t.index) return t.current;
  return i === 0 ? [] : t.moves[i - 1].stand;
}

function blocked(t: Itinerary, i: number, other: string[]) {
  return t.moves[i].passes.filter((edge) => other.includes(edge));
}

function successors(a: Itinerary, b: Itinerary, [i, j]: [number, number]) {
  const next: [number, number][] = [];
  if (i < a.moves.length && !blocked(a, i, standOf(b, j)).length)
    next.push([i + 1, j]);
  if (j < b.moves.length && !blocked(b, j, standOf(a, i)).length)
    next.push([i, j + 1]);
  return next;
}

function remaining(t: Itinerary, i: number) {
  return t.moves.slice(i).flatMap((m) => m.passes);
}

function sharedEdges(a: Itinerary, b: Itinerary) {
  return [
    ...new Set([
      ...remaining(a, a.index).filter((e) => b.current.includes(e)),
      ...remaining(b, b.index).filter((e) => a.current.includes(e)),
    ]),
  ];
}

export function completable(a: Itinerary, b: Itinerary) {
  const seen = new Set<string>();
  const stack: [number, number][] = [[a.index, b.index]];
  while (stack.length) {
    const state = stack.pop()!;
    if (state[0] === a.moves.length && state[1] === b.moves.length) return true;
    const key = state.join(':');
    if (seen.has(key)) continue;
    seen.add(key);
    stack.push(...successors(a, b, state));
  }
  return false;
}

export function deadlockRisk(a: Itinerary, b: Itinerary): string[] | null {
  return completable(a, b) ? null : sharedEdges(a, b);
}

function notStarted(t: Itinerary) {
  const stand = standOf(t, t.index);
  return t.index < t.moves.length && t.current.every((e) => stand.includes(e));
}

function afterMove(t: Itinerary): Itinerary {
  return { ...t, index: t.index + 1, current: t.moves[t.index].stand };
}

export function moveConflict(s: GameState, c: Consist, own = itinerary(s, c)) {
  if (!own || !notStarted(own)) return null;
  const next = afterMove(own);
  for (const other of s.consists) {
    if (other.id === c.id || other.offstage) continue;
    const theirs = itinerary(s, other);
    const edges = theirs && deadlockRisk(next, theirs);
    if (edges) return { other, edges };
  }
  return null;
}

export function entryConflict(s: GameState, newcomer: Consist) {
  const own = itinerary(s, newcomer);
  return own && moveConflict(s, newcomer, { ...own, index: 0, current: [] });
}
