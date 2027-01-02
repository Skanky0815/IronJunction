import { staffCall } from './level-voices';
import { reverseConsist } from './engine-coupling';
import type { Consist, GameState, Portal } from '../shared/types';
import { book } from './ledger';
import { radio } from './radio';
import { EMERGENCY_CLEARANCE_PRICE } from './prices';
import { activeRuns, runLabel, changeServiceDay } from './day-end';
import { parkConsist } from './day-end-reset';
import { localName, duty } from './level-services';
import type { OperatingRun } from './operating-runs';
import { finishTable } from './turntable';
import { completeVisit, transferExit } from './freight-phases';
import { freightVanId } from './freight-fleet';
import { offstageAt } from './portals';
import { COUPLER_GAP, consistLength } from './track';
import { trainLabel } from './train-numbers';
import { placeReturners, returnersOnLine } from './emergency-returners';

const INBOUND_FREIGHT = ['requested', 'approaching', 'atSignal', 'arriving'];

function consistOf(s: GameState, id: string) {
  return s.consists.find((c) => c.id === id);
}

function sendOffstage(s: GameState, c: Consist, portal: Portal) {
  parkConsist(s, c);
  c.stopReason = 'destination';
  const length = Math.min(consistLength(s, c), portal.zone);
  Object.assign(c, offstageAt(portal, length));
}

function recallDispatch({
  run: t,
}: Extract<OperatingRun, { kind: 'dispatch' }>) {
  t.phase = 'scheduled';
  t.waitReason = '';
  if ('siding' in t) {
    t.siding = null;
    t.awaitVisit = 0;
    t.awaitService = null;
  } else {
    delete t.stop;
    t.dwellRemaining = 0;
    if (t.stops === t.visit) t.completedVisits = t.visit;
    else t.visit = t.completedVisits;
  }
}

function recallSlot(
  s: GameState,
  trip: Extract<OperatingRun, { kind: 'slot' }>,
) {
  const { run, consistId } = trip;
  const c = consistOf(s, consistId)!;
  if (
    s.vehicles[c.vehicleIds[0]].kind !== 'locomotive' &&
    s.vehicles[c.vehicleIds.at(-1)!].kind === 'locomotive'
  )
    reverseConsist(s, c);
  if (run.coachId && (s.region || duty(s, 'turn', trip.service, consistId))) {
    const coaches = consistOf(s, run.coachId);
    if (coaches) {
      c.vehicleIds.push(...coaches.vehicleIds);
      s.consists = s.consists.filter((other) => other !== coaches);
    }
  }
  delete run.coachId;
  delete run.depotStep;
  run.phase = 'scheduled';
  c.movementMode = 'train';
}

function recallRuns(s: GameState) {
  const recalled: string[] = [];
  for (const trip of activeRuns(s)) {
    if (trip.kind === 'manual') continue;
    recalled.push(runLabel(s, trip));
    if (trip.kind === 'slot') recallSlot(s, trip);
    else if (trip.kind === 'dispatch') recallDispatch(trip);
    else recallFreight(s);
  }
  return recalled;
}

function rejoinPw(s: GameState, c: Consist) {
  const holder = s.consists.find(
    (x) => x.id !== c.id && x.vehicleIds.includes(freightVanId(s)),
  );
  if (!holder) return;
  if (holder.vehicleIds[0] === freightVanId(s))
    holder.head -= s.vehicles[freightVanId(s)].length + COUPLER_GAP;
  holder.vehicleIds = holder.vehicleIds.filter((id) => id !== freightVanId(s));
  if (!holder.vehicleIds.length)
    s.consists = s.consists.filter((x) => x !== holder);
  c.vehicleIds = [...c.vehicleIds, freightVanId(s)];
}

function recallFreight(s: GameState) {
  const f = s.freight;
  const c = f && consistOf(s, f.consistId);
  if (!f || !c) return;
  rejoinPw(s, c);
  delete f.pwTurnPurpose;
  sendOffstage(s, c, transferExit(s));
  f.waitReason = '';
  if (!INBOUND_FREIGHT.includes(f.phase)) return completeVisit(s, f, c);
  f.phase = 'scheduled';
  f.availableAt = s.time;
}

function inspectorNotice(s: GameState, recalled: string[], own: string[]) {
  const trains = recalled.length
    ? ` Zum Nachbarn zurückgenommen: ${recalled.join(', ')}.`
    : '';
  const returners = own.length
    ? ` Eigene Rückkehrer vor ${localName(s)}: ${own.join(', ')}.`
    : '';
  const facts = `Noträumung des Bahnhofs ${localName(s)} angeordnet.${trains}${returners} Dafür wurden ${EMERGENCY_CLEARANCE_PRICE} M im Kassenbuch gebucht.`;
  const call = {
    line: { id: 'fine' as const, vars: { facts, code: 'clearance' } },
    role: 'inspector' as const,
    ...staffCall(s, 'inspector'),
    targets: [],
  };
  radio(s, call, facts, 'warning');
}

export function emergencyClearance(s: GameState) {
  const recalled = recallRuns(s);
  finishTable(s);
  const returners = returnersOnLine(s);
  book(s, 'Strafen', -EMERGENCY_CLEARANCE_PRICE, 'Noträumung des Bahnhofs');
  inspectorNotice(
    s,
    recalled,
    returners.map((t) => trainLabel(t.train)),
  );
  changeServiceDay(s);
  placeReturners(s, returners);
}
