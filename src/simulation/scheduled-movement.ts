import { receiveMixed, deliverMixed } from './mixed-passenger';
import { handOverForShunting } from './traffic';
import { automaticPlatform, regionalStop } from './regional-platform';
import { shortTrack } from '../shared/level-interlocking';
import { manualPassenger, passengerReason } from './passenger-preparation';
import { scheduledPlatforms } from '../levels/regions/operation';
import { exitGoal, portalById } from './portals';
import { bookExchange } from './demand-traffic';
import { slotOperation, scheduledPlatform } from './run-intent';
import { departureNumber } from './linked-plan';
import { scheduledStop } from './passenger-exchange';
import { holdForDoors } from './passenger-doors';
import { moveRun, type Movement } from './run-cycle';
import { runAroundStop } from './station-stops';
import { admitRun } from './run-entry';
import { addEntry } from './timetable';
import { exchangeAction } from './exchange-plan';
import { duty, localName } from './level-services';
import { neighbourAtPortal } from './neighbours';
import { setHand as hand, passengerSiding } from './passenger-storage';
import { stageCounter } from './district-counter';

import type { Command, Consist, GameState } from '../shared/types';
import { attachDeliveries, goodsGoal, handleGoods } from './scheduled-exchange';
import { nextRun } from './scheduled-plan';
import type { ScheduledRun } from '../shared/scheduled-run';
import { onLine } from './line-arrival';
import { replenish } from './locomotive-classes';
import { lineFor } from './train-services';

import { emit } from './engine-events';
import { trainLabel } from './train-numbers';
import { dispatchCommand } from './engine-commands';
import { locate, consistLength } from './track';

function command(s: GameState, cmd: Command) {
  dispatchCommand(s, cmd, { automatic: true, prepared: false });
}

function phase(
  s: GameState,
  r: ScheduledRun,
  c: Consist,
  next: ScheduledRun['phase'],
  status: string,
  delay = 0,
) {
  r.phase = next;
  r.waitReason = '';
  r.ready = s.time + delay;
  c.status = status;
  emit(s, (trainLabel(c.train) || 'P ' + r.number) + ' · ' + status);
}

function drive(s: GameState, c: Consist, edgeId: string, distance: number) {
  command(s, { type: 'driveTo', consistId: c.id, edgeId, distance });
}

function approach(s: GameState, r: ScheduledRun, c: Consist) {
  if (r.phase === 'scheduled' && !bookExchange(s, c, r)) {
    r.ready = s.time + 2;
    return;
  }
  if (s.time < r.due) return;
  if (manualPassenger(s, c.id)) {
    return phase(s, r, c, 'preparing', 'Zug am Bahnsteig bereitstellen');
  }
  if (r.counter) return stageCounter(s, r, c);
  inbound(s, r, c);
}

function inbound(s: GameState, r: ScheduledRun, c: Consist) {
  if (r.phase === 'scheduled') startInbound(s, r, c);
  admitRun(s, c, r, {
    service: r.service,
    portal: r.entry,
    label: trainLabel(c.train),
    prepare: () => {
      if (!s.region || s.interlockingMode !== 'automatic' || !regionalStop(r))
        return;
      const at = automaticPlatform(s, c, r);
      if (!at) throw Error('Kein passendes Bahnsteiggleis frei.');
      r.track = at.edgeId;
    },
    begin: () => {
      if (s.region && !regionalStop(r))
        phase(s, r, c, 'departing', 'Durchfahrt nach ' + destination(s, r));
      else {
        const target = s.region ? 'zum Bahnsteig' : r.track.toUpperCase();
        phase(s, r, c, 'arriving', 'Einfahrt ' + target);
      }
      drive(s, c, ...goal(s, r, c));
    },
  });
}
function startInbound(s: GameState, r: ScheduledRun, c: Consist) {
  receiveMixed(s, r, c);
  if (c.vehicleIds.length && exchangeAction(s, r) === 'drop')
    attachDeliveries(s, r, c);
  c.train = { category: lineFor(s, r.service).category, number: r.number };
  if (c.vehicleIds.length && !s.linked?.plans?.[c.id])
    replenish(s.vehicles[c.vehicleIds[0]]);
  phase(
    s,
    r,
    c,
    'inbound',
    'Von ' +
      neighbourAtPortal(s.network, r.entry).name +
      ' nach ' +
      localName(s),
  );
}
function shunt(s: GameState, r: ScheduledRun, c: Consist) {
  const consistId = c.id;
  const path = turnPath(s, r);
  if (r.phase === 'unloading') {
    command(s, { type: 'movementMode', consistId, mode: 'shunt' });
    for (const [node, branch] of path.unloading) hand(s, node, branch);
    command(s, { type: 'split', consistId, after: 1 });
    r.coachId = s.consists.at(-1)!.id;
    phase(s, r, c, 'head', 'Lok zieht zum Prellbock vor', 10);
  } else if (r.phase === 'head') {
    for (const [node, branch] of path.headSwitches) hand(s, node, branch);
    phase(
      s,
      r,
      c,
      'loop',
      'Lok umfährt den Wagenzug über ' + path.via.toUpperCase(),
      5,
    );
  } else if (r.phase === 'loop') {
    for (const [node, branch] of path.loopSwitches) hand(s, node, branch);
    phase(s, r, c, 'neck', 'Lok zieht über die Weiche hinaus');
  } else if (r.phase === 'neck') {
    for (const [node, branch] of path.returning) hand(s, node, branch);
    phase(s, r, c, 'returning', 'Lok setzt an den Zugschluss', 5);
  }
}

function join(s: GameState, r: ScheduledRun, c: Consist) {
  const consistId = c.id;

  if (c.vehicleIds.length === 1) {
    command(s, { type: 'couple', consistId });
    delete r.coachId;
  }
  if (s.vehicles[c.vehicleIds[0]].kind !== 'locomotive')
    command(s, { type: 'reverse', consistId });
  continueAfterTurn(s, r, c);
}
export function readyPassenger(s: GameState, c: Consist) {
  const r = manualPassenger(s, c.id);
  if (!r || r.consistId !== c.id) throw Error('Zuglok des P-Zugs wählen.');
  const reason = passengerReason(s, r, c);
  if (reason) throw Error(reason);
  if (r.terminates)
    return phase(s, r, c, 'stabled', 'Lok im Bw · Wagen abgestellt');
  r.track = locate(s.network, c.path, c.head).edgeId;
  if (r.counter) r.stops[r.slot] = shortTrack(s.network, r.track);
  if (c.vehicleIds[0] !== c.id)
    command(s, { type: 'reverse', consistId: c.id });
  continueAfterTurn(s, r, c);
}

function continueAfterTurn(s: GameState, r: ScheduledRun, c: Consist) {
  const consistId = c.id;
  command(s, { type: 'movementMode', consistId, mode: 'train' });
  c.train = {
    category: lineFor(s, r.service).category,
    number: departureNumber(s, r),
  };
  phase(
    s,
    r,
    c,
    'boarding',
    'Einstieg Richtung ' + destination(s, r),
    scheduledStop(s, c, r),
  );
}

function exitTarget(s: GameState, r: ScheduledRun): [string, number] {
  const target = exitGoal(s.network, portalById(s.network, r.exit));
  return [target.edgeId, target.distance];
}

function goal(s: GameState, r: ScheduledRun, c: Consist): [string, number] {
  if (slotOperation(s, r) === 'exchange' && r.phase !== 'departing')
    return goodsGoal(s, r, c);
  switch (r.phase) {
    case 'departing':
      return exitTarget(s, r);
    case 'arriving':
      return [r.track, scheduledPlatform(s.network, r).distance];
    case 'head':
      return [...turnPath(s, r).head];
    case 'loop': {
      const { edgeId, distance } = runAroundStop(s.network, turnPath(s, r).via);
      return [edgeId, distance];
    }
    case 'neck':
      return [...turnPath(s, r).neck];
    case 'returning': {
      const wagons = s.consists.find((x) => x.id === r.coachId)!;
      const end = locate(
        s.network,
        wagons.path,
        wagons.head - consistLength(s, wagons),
      );
      return [end.edgeId, end.distance];
    }
    default:
      throw Error('Kein Fahrziel für Zugphase ' + r.phase);
  }
}

function afterUnloading(s: GameState, r: ScheduledRun, c: Consist) {
  if (s.region && (r.returnNumber || passengerSiding(s, r))) {
    if (!handOverForShunting(s, c, r)) return;
    phase(
      s,
      r,
      c,
      'preparing',
      r.terminates
        ? 'Wagen abstellen und Lok ins Bw fahren'
        : 'Zuglok umsetzen',
    );
    delete c.train;
    return;
  }
  shunt(s, r, c);
}
function move(
  s: GameState,
  r: ScheduledRun,
  c: Consist,
  front: ReturnType<typeof locate>,
) {
  if (r.phase === 'unloading') return afterUnloading(s, r, c);
  const [edge, distance] = goal(s, r, c);
  if (front.edgeId !== edge || Math.abs(front.distance - distance) > 0.15)
    return drive(s, c, edge, distance);
  if (r.phase === 'arriving') {
    r.arrivals[r.slot] ??= s.time;
    r.stops[r.slot] = shortTrack(s.network, r.track);
  }
  finishLeg(s, r, c);
}

function finishLeg(s: GameState, r: ScheduledRun, c: Consist) {
  if (slotOperation(s, r) === 'exchange' && r.phase !== 'departing')
    return handleGoods(s, r, c, phase);
  if (r.phase === 'arriving' && r.terminates && !passengerSiding(s, r)) {
    phase(s, r, c, 'boarding', 'Endstation · Dienstende', 86400);
    return;
  }
  if (r.phase === 'arriving' && slotOperation(s, r) === 'stop')
    return phase(
      s,
      r,
      c,
      'boarding',
      'Fahrgastwechsel',
      scheduledStop(s, c, r),
    );
  if (r.phase === 'arriving')
    return phase(
      s,
      r,
      c,
      'unloading',
      'Endstation ' + localName(s) + ' · Ausstieg',
      scheduledStop(s, c, r),
    );
  if (r.phase === 'returning') return join(s, r, c);
  shunt(s, r, c);
}

function destination(s: GameState, r: ScheduledRun) {
  return neighbourAtPortal(s.network, r.exit).name;
}

export function tickScheduledRun(s: GameState, r: ScheduledRun) {
  moveRun(s, r, 0, (c) => scheduledMovement(s, r, c));
}
export function scheduledMovement(
  s: GameState,
  r: ScheduledRun,
  c: Consist,
): Movement {
  return {
    enter: () => approach(s, r, c),
    outside: () => {
      if (!onLine(s, c) && deliverMixed(s, r, c)) nextRun(s, c, r);
    },
    observe: () => logDeparture(s, r, c),
    board: () =>
      phase(s, r, c, 'departing', 'Ausfahrt nach ' + destination(s, r)),
    exit: () => ({
      portal: r.exit,
      precise: true,
      drive: (goal) => drive(s, c, goal.edgeId, goal.distance),
      blocked: () => {
        throw Error('Streckenblock nach ' + destination(s, r) + ' noch belegt');
      },
      complete: () =>
        phase(s, r, c, 'outbound', 'Auf der Strecke nach ' + destination(s, r)),
    }),
    proceed: (front) => move(s, r, c, front),
    after: () => {
      if (r.phase === 'departing' && slotOperation(s, r) !== 'exchange')
        holdForDoors(s, c);
    },
  };
}

function logDeparture(s: GameState, r: ScheduledRun, c: Consist) {
  if (r.phase !== 'departing' || c.speed <= 0 || r.actual[r.slot] !== undefined)
    return;
  if (!c.train) throw Error('Zugnummer für die Abfahrt fehlt.');
  r.actual[r.slot] = s.time;
  addEntry(s, {
    ...c.train,
    service: r.service,
    plannedArrival: r.counter ? null : r.arrival,
    plannedDeparture: r.departure,
    arrival: r.arrivals[r.slot] ?? null,
    departure: s.time,
    stamped: null,
    stampable: null,
    stampPenalty: null,
  });
}

function turnPath(
  s: GameState,
  r: ScheduledRun,
): Extract<import('./level-services').Duty, { kind: 'turn' }>['loop'] {
  if (s.region) {
    const loop = scheduledPlatforms(s).loops?.[r.track];
    if (!loop) throw Error('Kein Umfahrweg für ' + r.track);
    return loop;
  }
  return duty(s, 'turn', r.service, r.consistId)!.loop;
}
