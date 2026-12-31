import { signalName } from '../shared/signal-labels';
import type { Consist, GameState } from '../shared/types';
import type { CabRequest, RadioLeg } from '../shared/shunting-types';
import type { CabAction } from '../shared/protocol';
import { cabOptions, parkedWagon } from './cab-destinations';
import { consistLength, locate, routeTo } from './track';
import { driverCall, radio } from './radio';
import { reversedCopy } from './journey-reach';
import { preparePoints, shuntRoute } from './interlocking';
import { acceptMove, proposeMove } from './engine-move';
import { acquireReservation, clearance } from './signalling';
import { switchOccupants } from './signalling-conflicts';
import { parkCab } from './cab-stop';

function reply(s: GameState, c: Consist, message: string) {
  const id = c.cab!.locomotiveId;
  const from = s.network.stations?.[0]?.name;
  radio(
    s,
    {
      role: 'dispatcher',
      from: from ? 'Fdl ' + from : 'Stellwerk',
      targets: [{ kind: 'vehicle', id }],
    },
    message,
  );
}

function checkWagons(s: GameState, proposal: Consist, leg: RadioLeg) {
  if (leg.wagon) {
    const group = s.consists.find((g) => g.id === leg.wagon);
    const goal = group && parkedWagon(s, group);
    if (
      !group ||
      !goal ||
      goal.edgeId !== leg.edgeId ||
      Math.abs(goal.distance - leg.distance) > 0.01
    )
      throw Error('Die Wagen stehen dort nicht mehr. Bitte neues Ziel wählen.');
    if (
      proposal.stopReason === 'occupied' &&
      clearance({ ...s, consists: [group] }, proposal) ===
        clearance(s, proposal)
    )
      return;
    throw Error('Der Weg zu den Wagen ist belegt.');
  }
  if (proposal.stopReason === 'occupied')
    throw Error('Der Fahrweg ist belegt.');
}

function prepare(s: GameState, c: Consist, leg: RadioLeg) {
  const front = locate(s.network, c.path, c.head);
  const { edgeId, distance } = leg;
  const fallback = routeTo(s.network, front, edgeId, distance, true)
    ? undefined
    : routeTo(s.network, front, edgeId, distance, 'all')?.legs;
  preparePoints(s, c, edgeId, distance, fallback);
}

function reserve(s: GameState, c: Consist, leg: RadioLeg) {
  const plain = { ...c, cab: undefined };
  const before = s.network.switches.map((sw) => sw.active);
  try {
    if (s.interlockingMode === 'automatic') prepare(s, plain, leg);
    const proposal = proposeMove(s, plain, leg);
    if (proposal.stopReason === 'signal')
      throw Error(
        `Signal ${signalName(s.network, proposal.signalWait!.signalId)} zeigt Halt.`,
      );
    checkWagons(s, proposal, leg);
    acquireReservation(s, proposal);
    acceptMove(c, { ...proposal, cab: c.cab });
  } catch (error) {
    s.network.switches.forEach((sw, i) => {
      sw.active = before[i];
    });
    throw error;
  }
}

function attempt(s: GameState, c: Consist, r: CabRequest, manual: boolean) {
  const leg = r.legs[0];
  const direction = leg.facing === 1 ? 'vorwärts' : 'rückwärts';
  if (s.vehicles[c.cab!.locomotiveId].facing !== leg.facing)
    return 'Bitte Steuerung ' + direction + ' auslegen.';
  if (s.interlockingMode === 'manual' && !manual)
    return (
      'Manuell · Weg bis ' +
      leg.label +
      ' stellen und mit „Wie sieht’s aus?“ prüfen.'
    );
  try {
    reserve(s, c, leg);
  } catch (e) {
    return (
      'Warte noch. ' + (e instanceof Error ? e.message : 'Fahrweg gesperrt.')
    );
  }
  r.phase = 'granted';
  c.status = 'Rangierfahrt zugelassen';
  const instruction = r.legs.length > 1 ? ' Danach frei melden.' : '';
  return `Frei bis ${leg.label} · ${direction}.${instruction}`;
}

export function review(s: GameState, c: Consist, ask = false) {
  const r = c.cab!.request!;
  const message = r.phase === 'waiting' ? attempt(s, c, r, ask) : r.message;
  r.retry = s.time + 1;
  if (ask || message !== r.message) reply(s, c, message);
  r.message = message;
}

export function tickCabRadio(s: GameState, c: Consist) {
  const r = c.cab?.request;
  if (!r) return;
  if (Math.abs(r.length - consistLength(s, c)) > 0.001) {
    delete c.cab!.request;
    return reply(s, c, 'Verband geändert. Bitte neu anfragen.');
  }
  if (
    r.phase === 'waiting' &&
    s.time >= r.retry &&
    !c.speed &&
    !c.uncoupling &&
    c.target === null
  )
    review(s, c);
}

function cleared(s: GameState, c: Consist, r: CabRequest) {
  const leg = r.legs[0];
  const reversed = s.vehicles[c.cab!.locomotiveId].facing !== leg.facing;
  const pos = locate(
    s.network,
    c.path,
    c.head - (reversed ? consistLength(s, c) : 0),
  );
  if (pos.edgeId !== leg.edgeId || Math.abs(pos.distance - leg.distance) > 0.01)
    return false;
  return !s.network.switches.some((sw) =>
    switchOccupants(s, sw).some((o) => o.consistId === c.id),
  );
}

export function arriveCab(s: GameState, c: Consist) {
  const r = c.cab!.request;
  parkCab(s, c);
  if (!r || r.legs.length === 1) return;
  r.phase = 'clear';
  r.message = 'Hast du die Weiche vollständig geräumt?';
  c.cab!.request = r;
  reply(s, c, r.message);
}

function preferred(
  s: GameState,
  c: Consist,
  routes: RadioLeg[][],
  via?: string,
) {
  if (via) return routes.find(([first]) => first.edgeId === via);
  if (routes.length < 2) return routes[0];
  const sign = s.vehicles[c.cab!.locomotiveId].facing;
  const open = ([first]: RadioLeg[]) => {
    const train = first.facing === sign ? c : reversedCopy(s, c);
    return shuntRoute(s, { ...train, cab: undefined }, first);
  };
  return (
    routes.find((path) => path[0].facing === sign && open(path)) ??
    routes.find(open) ??
    routes[0]
  );
}

function request(
  s: GameState,
  c: Consist,
  a: Extract<CabAction, { kind: 'request' }>,
) {
  if (!a.id) throw Error('Ziel fehlt.');
  const option = cabOptions(s, c, a.id)[0];
  const legs = option && preferred(s, c, option.routes, a.via);
  if (!legs) throw Error('Ziel nicht erreichbar. Bitte neu anfragen.');
  if (c.cab!.request) parkCab(s, c);
  const via = a.via ? ' über ' + legs[0].label : '';
  radio(s, driverCall(s, c), option.phrase + via + '.');
  c.cab!.request = {
    legs,
    length: consistLength(s, c),
    phase: 'waiting',
    message: '',
    retry: s.time,
  };
  review(s, c);
}

export function cabRadio(s: GameState, c: Consist, a: CabAction) {
  const r = c.cab!.request;
  if (a.kind === 'ask' && r) {
    radio(s, driverCall(s, c), 'Wie sieht’s aus?');
    return review(s, c, true);
  }
  if (c.speed || c.uncoupling || (!r && c.target !== null))
    throw Error('Erst anhalten und Fahrweg lösen.');
  if (a.kind === 'request') return request(s, c, a);
  if (!r) throw Error('Kein offener Fahrwunsch.');
  if (a.kind === 'withdraw') {
    radio(s, driverCall(s, c), 'Hat sich erledigt.');
    return parkCab(s, c);
  }
  if (a.kind !== 'reportFree' || r.phase !== 'clear' || !cleared(s, c, r))
    throw Error('Der Verband ist noch nicht frei.');
  radio(s, driverCall(s, c), 'Bin frei.');
  r.legs.shift();
  r.phase = 'waiting';
  review(s, c);
}

export function validRequest(s: GameState, c: Consist) {
  const r = c.cab?.request;
  if (r === undefined) return true;
  return (
    !!r &&
    Array.isArray(r.legs) &&
    r.legs.length > 0 &&
    r.legs.length <= 4 &&
    ['waiting', 'granted', 'clear'].includes(r.phase) &&
    Number.isFinite(r.retry) &&
    typeof r.message === 'string' &&
    Math.abs(r.length - consistLength(s, c)) < 0.001 &&
    !c.cab?.rolling &&
    (r.phase === 'granted') === (c.target !== null) &&
    (r.phase !== 'clear' || r.legs.length > 1) &&
    r.legs.every(
      (l) =>
        l &&
        typeof l.label === 'string' &&
        [1, -1].includes(l.facing) &&
        Number.isFinite(l.distance) &&
        l.distance >= 0 &&
        l.distance <= s.network.edges[l.edgeId]?.geometry.length,
    )
  );
}
