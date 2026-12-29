import type { Consist, GameState, Point } from '../../shared/types';
import { sample } from '../../simulation/geometry';
import { COUPLER_GAP, consistLength, locate } from '../../simulation/track';
import { continues, markOf } from '../radio/radio-feed';

const EPSILON = 1e-6;
type Contact = { at: Point; strength: number };

function ends(prev: GameState, state: GameState, train: Consist) {
  const id = train.vehicleIds[0];
  const vehicle = state.vehicles[id];
  if (!vehicle || train.offstage) return [];
  const travel = (vehicle.mileage - prev.vehicles[id].mileage) * 1000;
  if (travel < 0 || travel > (state.time - prev.time) * 80) return [];
  return [0, consistLength(prev, train)].map((offset) => {
    const p = locate(prev.network, train.path, train.head + travel - offset);
    const direction = offset ? -p.direction : p.direction;
    return { train, ...p, direction, approach: offset ? -travel : travel };
  });
}

type End = ReturnType<typeof ends>[number];

function contact(state: GameState, a: End, b: End, step: number) {
  if (
    a.train === b.train ||
    a.edgeId !== b.edgeId ||
    a.direction === b.direction
  )
    return;
  const closed = a.approach + b.approach;
  if (closed <= EPSILON) return;
  const gap = (b.distance - a.distance) * a.direction;
  if (Math.abs(gap - COUPLER_GAP) > EPSILON) return;
  const edge = state.network.edges[a.edgeId];
  const at = sample(edge.geometry, (a.distance + b.distance) / 2);
  const speed = Math.max(a.train.speed, b.train.speed, closed / step);
  return { at, strength: 0.35 + 0.65 * Math.min(1, speed / 0.6) };
}

export function bufferContacts(prev: GameState, state: GameState) {
  const hits: Contact[] = [];
  const step = state.time - prev.time;
  if (prev.levelId !== state.levelId || step <= 0 || step > 5) return hits;
  const last = markOf(prev);
  if (last && !continues(last, state.events)) return hits;
  const all = prev.consists.flatMap((c) => ends(prev, state, c));
  for (const a of all) {
    if (a.approach <= 0) continue;
    for (const b of all) {
      if (b.approach > 0 && b.train.id < a.train.id) continue;
      const hit = contact(state, a, b, step);
      if (hit) hits.push(hit);
    }
  }
  return hits;
}
