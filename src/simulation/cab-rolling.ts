import type { Consist, GameState, Leg } from '../shared/types';
import { locate, transitions } from './track';
import { proposeMove, acceptMove } from './engine-move';
import { acquireReservation } from './signalling';
import { stopped } from './engine-guards';
import { emit } from './engine-events';
import { brakingDistance } from './motion';
import { SWITCH_CLEARANCE } from './signalling-reservation';

const renewDistance = (c: Consist) => brakingDistance(c.speed) + 8;
const windowLength = (c: Consist) => renewDistance(c) + 20;

function endMargin(s: GameState, leg: Leg) {
  const edge = s.network.edges[leg.edgeId];
  const node = leg.direction === 1 ? edge.to : edge.from;
  const sw = s.network.switches.find((x) => x.nodeId === node);
  if (!sw) return 0;
  const t = s.network.turnouts.find((x) => x.switchId === sw.id);
  return (t?.clearance[leg.edgeId] ?? SWITCH_CLEARANCE) + 0.1;
}

function ahead(s: GameState, c: Consist) {
  const tip = locate(s.network, c.path, c.head);
  const path = c.path.slice(0, tip.index + 1);
  let end = tip.start + s.network.edges[tip.edgeId].geometry.length;
  const horizon = c.head + windowLength(c) + 1;
  while (end <= horizon + endMargin(s, path.at(-1)!)) {
    const last = path.at(-1)!;
    const next = transitions(s.network, last);
    if (next.length !== 1 || path.some((l) => l.edgeId === next[0].edgeId)) {
      end -= endMargin(s, last);
      break;
    }
    path.push(next[0]);
    end += s.network.edges[next[0].edgeId].geometry.length;
  }
  if (end <= c.head + 0.05)
    throw Error('Gleisende oder falsch stehende Weiche.');
  const goal = locate(s.network, path, Math.min(end, horizon));
  return proposeMove(s, c, goal);
}

function section(s: GameState, c: Consist, proposal: Consist, end: number) {
  const part = { ...proposal, target: end };
  if (end < proposal.target! - 1e-7) {
    part.stopReason = 'destination';
    delete part.signalWait;
  }
  const tip = locate(s.network, part.path, end);
  part.path = part.path.slice(0, tip.index + 1);
  acquireReservation(s, part);
  acceptMove(c, part);
  if (end < proposal.target! - 1e-7) c.cab!.rolling = true;
  else delete c.cab!.rolling;
}

function reserveAhead(s: GameState, c: Consist) {
  const proposal = ahead(s, c);
  const start = c.target ?? c.head;
  let end = Math.min(proposal.target!, c.head + windowLength(c));
  if (end <= start + 1e-7) return void delete c.cab!.rolling;
  for (;;) {
    try {
      return section(s, c, proposal, end);
    } catch (error) {
      if (end - start < 1) throw error;
      end = start + (end - start) / 2;
    }
  }
}
export function beginRolling(s: GameState, c: Consist) {
  try {
    stopped(s, c);
    reserveAhead(s, c);
  } catch (error) {
    c.status =
      'Anfahren gesperrt · ' +
      (error instanceof Error ? error.message : 'Fahrweg prüfen.');
    throw error;
  }
  c.status = 'Fahrt ohne Ziel';
}

export function extendRolling(s: GameState, c: Consist) {
  if (!c.cab || c.target! - c.head > renewDistance(c)) return;
  const r = s.reservations.find((r) => r.consistId === c.id);
  if (!r || r.released) return void delete c.cab.rolling;
  try {
    reserveAhead(s, c);
  } catch (error) {
    delete c.cab.rolling;
    emit(
      s,
      error instanceof Error ? error.message : 'Ende des gesicherten Fahrwegs.',
      'warning',
    );
  }
}
