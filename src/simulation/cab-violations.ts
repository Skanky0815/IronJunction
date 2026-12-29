import { signalName } from '../shared/signal-labels';
import type { Consist, GameState } from '../shared/types';
import { signalControlsMovement } from './interlocking-system';
import { book } from './ledger';
import { staffCall } from './level-voices';
import { KMH } from './motion-constants';
import { radio } from './radio';
import { signalAspect } from './signalling-aspects';
import { currentVmax, pathRestrictions } from './speed-profile';
import { limitAhead } from './stop-markers';
import { locate } from './track';

export const SPEED_TOLERANCE_KMH = 2;
export const CAB_FINES = {
  'cab-signal': 50,
  'cab-limit': 30,
  'cab-speed': 15,
};

type Violation = {
  code: keyof typeof CAB_FINES;
  what: string;
  brief: string;
  at: number;
};

function closedSignals(s: GameState, c: Consist, to: number): Violation[] {
  const found: Violation[] = [];
  let start = 0;
  for (const leg of c.path) {
    const length = s.network.edges[leg.edgeId].geometry.length;
    for (const signal of s.network.signals) {
      const p = signal.position;
      if (p.edgeId !== leg.edgeId || p.direction !== leg.direction) continue;
      if (!signalControlsMovement(s.network, signal, c.movementMode)) continue;
      const at =
        start + (leg.direction === 1 ? p.distance : length - p.distance);
      if (at < c.head - 1e-7 || at >= to - 1e-7) continue;
      if (signalAspect(s, signal.id) !== 'halt') continue;
      found.push({
        code: 'cab-signal',
        what: `Signal ${signalName(s.network, signal.id)} bei Halt überfahren`,
        brief: 'Signal bei Halt überfahren',
        at,
      });
    }
    start += length;
  }
  return found;
}

function closedLimit(s: GameState, c: Consist, to: number): Violation[] {
  const limit = limitAhead(s, c.path, c.head, to, c.movementMode, c.id);
  if (limit?.marker.kind !== 'shuntLimit') return [];
  return [
    {
      code: 'cab-limit',
      what: `${limit.marker.name} ohne Zustimmung überfahren`,
      brief: 'Rangiergrenze ohne Zustimmung überfahren',
      at: limit.at,
    },
  ];
}

const kmh = (speed: number) => Math.round(speed / KMH);

export function cabLimits(s: GameState, c: Consist) {
  const now = kmh(currentVmax(s, c).limit);
  const slower = pathRestrictions(s.network, c.path)
    .filter((r) => r.from > c.head && r.from < (c.target ?? c.head))
    .map((r) => kmh(r.limit))
    .filter((limit) => limit < now);
  return { now, ahead: slower.length ? Math.min(...slower) : null };
}

function speeding(s: GameState, c: Consist): Violation[] {
  const cab = c.cab!;
  const { limit, reason } = currentVmax(s, c);
  if (c.speed <= limit + 1e-7) delete cab.speeding;
  if (cab.speeding || c.speed <= limit + SPEED_TOLERANCE_KMH * KMH) return [];
  cab.speeding = true;
  return [
    {
      code: 'cab-speed',
      what: `Schneller als ${kmh(limit)} km/h gefahren (${reason})`,
      brief: `Schneller als die erlaubten ${kmh(limit)} km/h gefahren`,
      at: c.head,
    },
  ];
}

function charge(s: GameState, c: Consist, v: Violation) {
  const id = c.cab!.locomotiveId;
  const fine = CAB_FINES[v.code];
  const place = s.network.edges[locate(s.network, c.path, v.at).edgeId].name;
  const group = `selbstfahrt:${v.code}:`;
  const turn = s.ledger.entries.filter((e) => e.ref?.startsWith(group)).length;
  const text = `Lok ${s.vehicles[id].number} · ${v.what} · ${place}`;
  book(s, 'Strafen', -fine, text, group + s.nextId);
  const facts = `${v.brief}: ${fine} M Strafe.`;
  const call = {
    line: {
      id: 'fine' as const,
      vars: { facts, code: v.code, turn: String(turn) },
    },
    role: 'inspector' as const,
    ...staffCall(s, 'inspector'),
    targets: [{ kind: 'vehicle' as const, id }],
  };
  radio(s, call, facts, 'warning');
}

export function judgePassing(s: GameState, c: Consist, distance: number) {
  if (!c.cab || distance <= 0) return;
  const to = c.head + distance;
  for (const v of [...closedSignals(s, c, to), ...closedLimit(s, c, to)])
    charge(s, c, v);
}

export function judgeSpeed(s: GameState, c: Consist) {
  if (!c.cab) return;
  for (const v of speeding(s, c)) charge(s, c, v);
}
