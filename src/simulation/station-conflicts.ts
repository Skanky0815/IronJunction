import type {
  Consist,
  GameState,
  ThroughServiceId,
  ThroughTraffic,
} from '../shared/types';
import { occupancy } from './track';
import { throughIndex, throughMoves, type Move } from './through-routes';
import { overtakeAwaited, overtaker } from './overtaking';

export type Itinerary = {
  moves: Move[];
  index: number;
  current: string[];
  id?: string;
  awaits?: { id: string; move: number };
};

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

function throughItinerary(
  s: GameState,
  t: ThroughTraffic,
  c: Consist,
): Itinerary {
  const awaited = t.siding && overtakeAwaited(s, t) && overtaker(s, t);
  const awaits = awaited ? { awaits: { id: awaited.id, move: 2 } } : {};
  return {
    moves: throughMoves(t),
    index: throughIndex[t.phase],
    current: standing(s, c),
    ...awaits,
  };
}

const THROUGH: ThroughServiceId[] = ['express', 'goods', 'special'];

function serviceItinerary(s: GameState, c: Consist): Itinerary | null {
  if (c.id === s.passenger?.consistId) return passengerItinerary(s, c);
  if (c.id === s.freight?.consistId) return freightItinerary(s, c);
  for (const id of THROUGH) {
    const t = s[id];
    if (t && c.id === t.consistId) return throughItinerary(s, t, c);
  }
  return null;
}

export function itinerary(s: GameState, c: Consist): Itinerary | null {
  const t = serviceItinerary(s, c);
  return t && { ...t, id: c.id };
}

function standOf(t: Itinerary, i: number) {
  if (i === t.index) return t.current;
  return i === 0 ? [] : t.moves[i - 1].stand;
}

function blocked(t: Itinerary, i: number, other: string[]) {
  return t.moves[i].passes.filter((edge) => other.includes(edge));
}

function othersStand(all: Itinerary[], state: number[], k: number) {
  return all.flatMap((t, i) => (i === k ? [] : standOf(t, state[i])));
}

function awaitedDone(all: Itinerary[], state: number[], k: number) {
  const awaits = all[k].awaits;
  if (!awaits || state[k] !== awaits.move) return true;
  const j = all.findIndex((t) => t.id === awaits.id);
  return j < 0 || state[j] === all[j].moves.length;
}

function successors(all: Itinerary[], state: number[]) {
  const next: number[][] = [];
  all.forEach((t, k) => {
    if (
      state[k] < t.moves.length &&
      awaitedDone(all, state, k) &&
      !blocked(t, state[k], othersStand(all, state, k)).length
    )
      next.push(state.map((v, i) => (i === k ? v + 1 : v)));
  });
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

export function completableAll(all: Itinerary[]) {
  const seen = new Set<string>();
  const stack = [all.map((t) => t.index)];
  while (stack.length) {
    const state = stack.pop()!;
    if (state.every((v, i) => v === all[i].moves.length)) return true;
    const key = state.join(':');
    if (seen.has(key)) continue;
    seen.add(key);
    stack.push(...successors(all, state));
  }
  return false;
}

export function completable(a: Itinerary, b: Itinerary) {
  return completableAll([a, b]);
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

function activeItineraries(s: GameState, c: Consist, own: Itinerary) {
  const all = s.consists
    .filter((other) => other.id !== c.id)
    .map((other) => ({ other, theirs: itinerary(s, other) }))
    .filter((o): o is { other: Consist; theirs: Itinerary } => !!o.theirs);
  const awaited = [
    own,
    ...all.filter((o) => !o.other.offstage).map((o) => o.theirs),
  ].map((t) => t.awaits?.id);
  return all.filter((o) => !o.other.offstage || awaited.includes(o.other.id));
}

function conflictFrom(s: GameState, c: Consist, state: Itinerary) {
  const others = activeItineraries(s, c, state);
  if (completableAll([state, ...others.map((o) => o.theirs)])) return null;
  const paired = others.map((o) => ({
    other: o.other,
    edges: deadlockRisk(state, o.theirs) ?? sharedEdges(state, o.theirs),
  }));
  return paired.find((o) => o.edges.length) ?? paired[0] ?? null;
}

export function moveConflict(s: GameState, c: Consist, own = itinerary(s, c)) {
  if (!own || !notStarted(own)) return null;
  return conflictFrom(s, c, afterMove(own));
}

export function entryConflict(s: GameState, newcomer: Consist) {
  const own = itinerary(s, newcomer);
  if (!own) return null;
  const entry = own.moves[0].passes[0];
  return conflictFrom(s, newcomer, { ...own, index: 0, current: [entry] });
}
