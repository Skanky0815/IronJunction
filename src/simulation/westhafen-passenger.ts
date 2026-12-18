import { stageCounter } from './district-counter';
import { inboundMovement } from './district-gate';
import type { Command, Consist, GameState } from '../shared/types';
import { attachDeliveries, goodsGoal, handleGoods } from './westhafen-goods';
import { nextRun } from './westhafen-schedule';
import type { WesthafenRun } from '../shared/westhafen-run';
import { lineArrival, onLine } from './line-arrival';
import { replenish } from './locomotive-classes';
import { serviceLines } from './train-services';

import { emit } from './engine-events';
import { trainLabel } from './train-numbers';
import {
  archiveTraffic,
  enterTraffic,
  entryWaitReason,
  launchArrival,
  trafficWait,
  releaseTraffic,
} from './traffic';
import { dispatchCommand } from './engine-commands';
import { exitGoal, portalById } from './portals';
import { locate, consistLength } from './track';

const line = serviceLines.passenger;
function command(s: GameState, cmd: Command) {
  dispatchCommand(s, cmd, { automatic: true, prepared: false });
}

function phase(
  s: GameState,
  r: WesthafenRun,
  c: Consist,
  next: WesthafenRun['phase'],
  status: string,
  delay = 0,
) {
  r.phase = next;
  r.waitReason = '';
  r.ready = s.time + delay;
  c.status = status;
  emit(s, trainLabel(c.train) + ' · ' + status);
}

function drive(s: GameState, c: Consist, edgeId: string, distance: number) {
  command(s, { type: 'driveTo', consistId: c.id, edgeId, distance });
}

function approach(s: GameState, r: WesthafenRun, c: Consist) {
  if (s.time < r.due) return;
  if (r.counter) return stageCounter(s, r, c);
  if (s.district && r.entry === 'east-in' && !inboundMovement(s, r.service)) {
    r.waitReason = 'Wartet auf Abfahrt aus Falkenried';
    return;
  }
  if (r.phase === 'scheduled') {
    if (r.service === 'goods' && r.entry === 'east-in')
      attachDeliveries(s, r, c);
    c.train = { category: serviceLines[r.service].category, number: r.number };
    replenish(s.vehicles[c.vehicleIds[0]]);
    phase(
      s,
      r,
      c,
      'inbound',
      r.entry === 'east-in'
        ? 'Von Falkenried nach Westhafen'
        : 'Von Großstadt nach Westhafen',
    );
  }
  const trip = lineArrival(s, c, r.entry, r.due, false);
  if (trip.reason) throw Error(trip.reason);
  r.waitReason = '';
  if (!trip.arrived) return;
  if (!enterTraffic(s, c, r.entry)) throw Error(entryWaitReason(s, r.entry, c));
  phase(s, r, c, 'arriving', 'Einfahrt ' + r.track.toUpperCase());
  drive(s, c, ...goal(s, r, c));
  launchArrival(s, c, r.entry, trip);
}

function platform(s: GameState, r: WesthafenRun) {
  return s.network.stopMarkers.find(
    (m) => m.id === 'H-' + r.track.toUpperCase(),
  )!.position.distance;
}

function hand(s: GameState, node: string, branch: string) {
  const sw = s.network.switches.find((w) => w.nodeId === node)!;
  if (sw.active === branch) return;
  if (!sw.hand || !sw.branches.includes(branch))
    throw Error('Ungültiger Umfahrweg');
  command(s, { type: 'switch', switchId: sw.id });
}

function shunt(s: GameState, r: WesthafenRun, c: Consist) {
  const consistId = c.id;
  if (r.phase === 'unloading') {
    command(s, { type: 'movementMode', consistId, mode: 'shunt' });
    hand(s, 'wu1', 'u1p4');
    hand(s, 'wp3', 'p3');
    command(s, { type: 'split', consistId, after: 1 });
    r.coachId = s.consists.at(-1)!.id;
    phase(s, r, c, 'head', 'Lok zieht zum Prellbock vor', 10);
  } else if (r.phase === 'head') {
    hand(s, 'wp3', 'u1p3');
    hand(s, 'wu1', 'u1p3');
    phase(s, r, c, 'loop', 'Lok umfährt den Wagenzug über U1', 5);
  } else if (r.phase === 'loop') {
    hand(s, 'sa', 'u1o3');
    phase(s, r, c, 'neck', 'Lok zieht über die Ostweiche hinaus');
  } else if (r.phase === 'neck') {
    hand(s, 'wp3', 'p3');
    hand(s, 'sa', 'u1d');
    phase(s, r, c, 'returning', 'Lok setzt an den Zugschluss', 5);
  }
}

function join(s: GameState, r: WesthafenRun, c: Consist) {
  const consistId = c.id;

  if (c.vehicleIds.length === 1) {
    command(s, { type: 'couple', consistId });
    delete r.coachId;
  }
  if (s.vehicles[c.vehicleIds[0]].kind !== 'locomotive')
    command(s, { type: 'reverse', consistId });
  command(s, { type: 'movementMode', consistId, mode: 'train' });
  c.train = { category: 'P', number: r.number + 1 };
  phase(s, r, c, 'boarding', 'Einstieg Richtung Falkenried', line.dwell / 2);
}

function goal(s: GameState, r: WesthafenRun, c: Consist): [string, number] {
  if (r.service === 'goods' && r.phase !== 'departing')
    return goodsGoal(s, r, c);
  switch (r.phase) {
    case 'arriving':
      return [r.track, platform(s, r)];
    case 'head':
      return ['p3k', 13];
    case 'loop':
      return ['u1', s.network.edges.u1.geometry.length / 2];
    case 'neck':
      return ['p3neck', 30];
    case 'returning': {
      const wagons = s.consists.find((x) => x.id === r.coachId)!;
      const end = locate(
        s.network,
        wagons.path,
        wagons.head - consistLength(s, wagons),
      );
      return [end.edgeId, end.distance];
    }
    default: {
      const target = exitGoal(s.network, portalById(s.network, r.exit));
      return [target.edgeId, target.distance];
    }
  }
}

function move(s: GameState, r: WesthafenRun, c: Consist) {
  if (c.target !== null || c.speed || c.journey) return;
  if (!releaseTraffic(s, c)) throw Error('Fahrstraße noch festgelegt');
  if (r.phase === 'unloading') return shunt(s, r, c);
  if (r.phase === 'boarding') {
    if (s.time < r.departure) return;
    phase(s, r, c, 'departing', 'Ausfahrt nach ' + destination(r));
  }
  const [edge, distance] = goal(s, r, c);
  const front = locate(s.network, c.path, c.head);
  if (front.edgeId !== edge || Math.abs(front.distance - distance) > 0.15)
    return drive(s, c, edge, distance);
  if (r.phase === 'arriving') {
    r.arrivals[r.slot] ??= s.time;
    r.stops[r.slot] = r.track.toUpperCase();
  }
  finishLeg(s, r, c);
}

function finishLeg(s: GameState, r: WesthafenRun, c: Consist) {
  if (r.service === 'goods' && r.phase !== 'departing')
    return handleGoods(s, r, c, phase);
  if (r.phase === 'arriving' && r.service !== 'passenger')
    return phase(
      s,
      r,
      c,
      'boarding',
      'Fahrgastwechsel',
      r.departure - r.arrival,
    );
  if (r.phase === 'arriving')
    return phase(
      s,
      r,
      c,
      'unloading',
      'Endstation Westhafen · Ausstieg',
      line.dwell / 2,
    );
  if (r.phase === 'returning') return join(s, r, c);
  if (r.phase !== 'departing') return shunt(s, r, c);
  if (!archiveTraffic(s, c, r.exit))
    throw Error('Streckenblock nach ' + destination(r) + ' noch belegt');
  phase(s, r, c, 'outbound', 'Auf der Strecke nach ' + destination(r));
}

function destination(r: WesthafenRun) {
  return r.exit === 'east-out' ? 'Falkenried' : 'Großstadt';
}

export function tickWesthafen(s: GameState, r: WesthafenRun) {
  if (s.time < r.ready) return;
  const c = s.consists.find((x) => x.id === r.consistId)!;
  try {
    if (r.phase === 'scheduled' || r.phase === 'inbound')
      return approach(s, r, c);
    if (r.phase === 'outbound') {
      if (!onLine(s, c)) nextRun(s, c, r);
      return;
    }
    if (r.phase === 'departing' && c.speed > 0) r.actual[r.slot] ??= s.time;
    move(s, r, c);
    r.waitReason = '';
  } catch (error) {
    trafficWait(
      s,
      r,
      trainLabel(c.train),
      error instanceof Error ? error.message : String(error),
    );
    r.ready = s.time + 2;
  }
}
