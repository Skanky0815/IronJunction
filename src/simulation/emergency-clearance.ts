import type { Consist, GameState, Portal, TransferTrip } from '../shared/types';
import { book } from './ledger';
import { radio } from './radio';
import { EMERGENCY_CLEARANCE_PRICE } from './prices';
import { changeServiceDay } from './day-end';
import { REGULAR_SERVICES, regularLabel } from './day-end-services';
import { completeVisit, freightWho, transferPortal } from './freight-phases';
import { FREIGHT_BAGGAGE } from './freight-fleet';
import { offstageAt, portalById } from './portals';
import { COUPLER_GAP, consistLength } from './track';
import { trainLabel } from './train-numbers';

const INBOUND_FREIGHT = ['requested', 'approaching', 'atSignal', 'arriving'];

function consistOf(s: GameState, id: string) {
  return s.consists.find((c) => c.id === id);
}

function sendOffstage(s: GameState, c: Consist, portal: Portal) {
  delete c.journey;
  delete c.plan;
  delete c.reverseGoal;
  delete c.signalWait;
  delete c.pullOut;
  delete c.doorHold;
  c.target = null;
  c.speed = 0;
  c.acceleration = 0;
  c.stopReason = 'destination';
  const length = Math.min(consistLength(s, c), portal.zone);
  Object.assign(c, offstageAt(portal, length));
}

function recallRegular(s: GameState, recalled: string[]) {
  for (const key of REGULAR_SERVICES) {
    const t = s[key];
    if (!t || t.phase === 'scheduled') continue;
    recalled.push(regularLabel(s, key));
    t.phase = 'scheduled';
    t.waitReason = '';
    if ('siding' in t) {
      t.siding = null;
      t.awaitVisit = 0;
      t.awaitService = null;
    } else {
      delete t.stop;
      delete t.crossingPartnerVisit;
      t.dwellRemaining = 0;
      if (t.stops === t.visit) t.completedVisits = t.visit;
      else t.visit = t.completedVisits;
    }
  }
}

function rejoinPw(s: GameState, c: Consist) {
  const holder = s.consists.find(
    (x) => x.id !== c.id && x.vehicleIds.includes(FREIGHT_BAGGAGE),
  );
  if (!holder) return;
  if (holder.vehicleIds[0] === FREIGHT_BAGGAGE)
    holder.head -= s.vehicles[FREIGHT_BAGGAGE].length + COUPLER_GAP;
  holder.vehicleIds = holder.vehicleIds.filter((id) => id !== FREIGHT_BAGGAGE);
  if (!holder.vehicleIds.length)
    s.consists = s.consists.filter((x) => x !== holder);
  c.vehicleIds = [...c.vehicleIds, FREIGHT_BAGGAGE];
}

function recallFreight(s: GameState, recalled: string[]) {
  const f = s.freight;
  const c = f && consistOf(s, f.consistId);
  if (!f || !c || c.offstage) return;
  if (['waiting', 'complete'].includes(f.phase)) return;
  recalled.push(freightWho(s));
  rejoinPw(s, c);
  delete f.pwTurnPurpose;
  sendOffstage(s, c, transferPortal(s));
  f.waitReason = '';
  if (!INBOUND_FREIGHT.includes(f.phase)) return completeVisit(s, f, c);
  f.phase = 'scheduled';
  f.availableAt = s.time;
}

function recallTransfer(s: GameState, trip: TransferTrip) {
  const c = consistOf(s, trip.consistId);
  if (!c || c.offstage) return false;
  sendOffstage(s, c, portalById(s.network, trip.portalId));
  trip.phase = 'returning';
  trip.returnAt = s.time;
  trip.waitReason = '';
  return true;
}

function recallTransfers(s: GameState, recalled: string[]) {
  for (const trip of s.transfers.trips)
    if (trip.phase === 'entering' && recallTransfer(s, trip))
      recalled.push(trainLabel(trip.train));
}

function inspectorNotice(s: GameState, recalled: string[]) {
  const trains = recalled.length
    ? ` Zum Nachbarn zurückgenommen: ${recalled.join(', ')}.`
    : '';
  const facts = `Noträumung des Bahnhofs Falkenried angeordnet.${trains} Dafür wurden ${EMERGENCY_CLEARANCE_PRICE} M im Kassenbuch gebucht.`;
  const call = {
    line: { id: 'fine' as const, vars: { facts, code: 'clearance' } },
    role: 'inspector' as const,
    from: 'Albrecht von Hagen · Bahnaufsicht',
    speaker: 'albrecht-von-hagen' as const,
    targets: [],
  };
  radio(s, call, facts, 'warning');
}

export function emergencyClearance(s: GameState) {
  const recalled: string[] = [];
  recallRegular(s, recalled);
  recallFreight(s, recalled);
  recallTransfers(s, recalled);
  book(s, 'Strafen', -EMERGENCY_CLEARANCE_PRICE, 'Noträumung des Bahnhofs');
  inspectorNotice(s, recalled);
  changeServiceDay(s);
}
