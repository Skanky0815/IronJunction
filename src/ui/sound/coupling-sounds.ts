import type { Consist, GameState, Point } from '../../shared/types';
import { sample } from '../../simulation/geometry';
import { COUPLER_GAP, locate } from '../../simulation/track';
import { continues, markOf } from '../radio/radio-feed';

type Change = { name: 'couple' | 'uncouple'; at: Point };

function pointAt(s: GameState, c: Consist, offset: number) {
  const p = locate(s.network, c.path, c.head - offset);
  return sample(s.network.edges[p.edgeId].geometry, p.distance);
}

function connected(state: GameState, apart: GameState, name: Change['name']) {
  const groups = new Map<string, string>();
  for (const c of apart.consists)
    if (!c.offstage) for (const id of c.vehicleIds) groups.set(id, c.id);
  const changes: Change[] = [];
  for (const c of state.consists) {
    if (c.offstage) continue;
    let offset = 0;
    for (let i = 1; i < c.vehicleIds.length; i++) {
      const id = c.vehicleIds[i - 1];
      offset += state.vehicles[id].length + COUPLER_GAP;
      const a = groups.get(id);
      const b = groups.get(c.vehicleIds[i]);
      if (!a || !b || a === b) continue;
      const at = pointAt(state, c, offset - COUPLER_GAP / 2);
      changes.push({ name, at });
    }
  }
  return changes;
}

export function couplingSounds(prev: GameState, state: GameState): Change[] {
  const step = state.time - prev.time;
  if (state.levelId !== prev.levelId || step < 0 || step > 5) return [];
  if (state.events.at(-1)?.id === prev.events.at(-1)?.id) return [];
  const last = markOf(prev);
  if (last && !continues(last, state.events)) return [];
  const since = last?.id ?? -1;
  if (!state.events.some((e) => e.id > since && e.kind === 'success'))
    return [];
  return [
    ...connected(state, prev, 'couple'),
    ...connected(prev, state, 'uncouple'),
  ];
}

type Knock = { at: Point; delay: number };

function bufferWave(state: GameState, c: Consist, engine: number) {
  const knocks: Knock[] = [];
  const gap = Math.min(0.16, 1.6 / (c.vehicleIds.length - 1));
  let offset = 0;
  for (let i = 1; i < c.vehicleIds.length; i++) {
    offset += state.vehicles[c.vehicleIds[i - 1]].length + COUPLER_GAP;
    const distance = i <= engine ? engine - i : i - engine - 1;
    const at = pointAt(state, c, offset - COUPLER_GAP / 2);
    const delay = gap * (distance + [0, 0.22, -0.11][distance % 3]);
    knocks.push({ at, delay });
  }
  return knocks.sort((a, b) => a.delay - b.delay);
}

export function bufferSounds(prev: GameState, state: GameState): Knock[] {
  const step = state.time - prev.time;
  if (state.levelId !== prev.levelId || step <= 0 || step > 5) return [];
  const knocks: Knock[] = [];
  for (const c of state.consists) {
    if (c.offstage || !c.speed || c.vehicleIds.length < 2) continue;
    const before = prev.consists.find((old) => old.id === c.id);
    if (!before || before.offstage || before.speed !== 0) continue;
    const engine = c.vehicleIds.findIndex(
      (id) => state.vehicles[id].kind === 'locomotive',
    );
    if (engine < 0 || !before.vehicleIds.includes(c.vehicleIds[engine]))
      continue;
    knocks.push(...bufferWave(state, c, engine));
  }
  return knocks;
}
