import { exchangeAction } from './exchange-plan';
import {
  setDown,
  clearDeliveredOrder,
  groupBlocked,
  groupPosition,
  handOverLoads,
} from './wagon-handover';

import { exchangeWagon } from './level-shunting';
import { yard, duty, pickupLabel } from './level-services';
import { scheduledConsist, dropLabel } from './service-stock';
import type { Command, Consist, GameState } from '../shared/types';
import type { ScheduledRun } from '../shared/scheduled-run';
import { lineFor } from './train-services';
import { consistLength, occupancy } from './track';
import { deliverPurchases } from './procurement';
import { offstageAt, portalById } from './portals';

import { planEconomy } from './economy';
import { dispatchCommand } from './engine-commands';
import { manBrakesUpTo } from './brake-manning';
import { consistBrakeRule } from './train-brakemen';

export function goodsTrain(s: GameState) {
  return scheduledConsist(s, duty(s, 'exchange')!.service, yard(s).drop);
}
export function plannedTrain(s: GameState, c: Consist) {
  const loco = lineFor(s, duty(s, 'exchange')!.service).locomotive.id;
  const core = c.vehicleIds.filter(
    (id) => !yard(s).wagons.includes(id) && !id.startsWith('kauf-'),
  );
  if (core[0] !== loco) core.reverse();
  return { ...c, vehicleIds: [...core, ...yard(s).wagons] };
}

export function attachDeliveries(s: GameState, r: ScheduledRun, c: Consist) {
  const portal = portalById(s.network, r.entry);
  const added = deliverPurchases(s, r.visit, consistLength(s, c), portal.zone);
  if (!added.length) return;
  c.vehicleIds.push(...added);
  Object.assign(c, offstageAt(portal, consistLength(s, c)));
  r.track = yard(s).drop;
}

export function unloadGoods(s: GameState, c: Consist) {
  const ids = c.vehicleIds.slice(yard(s).core);
  const orders = ids.map((id) => {
    const order = s.orders.find((o) => o.vehicleId === id);
    if (!order || !exchangeWagon(s, order))
      throw Error('Auftrag für die Wagengruppe fehlt.');
    return order;
  });
  if (orders.length) {
    const wait = handOverLoads(s, yard(s).destination, orders);
    if (wait) throw Error(wait);
  }
  for (const o of orders) {
    const id = o.vehicleId;
    clearDeliveredOrder(s, o);
    s.vehicles[id].destination = dropLabel(s);
  }
  planEconomy(s);
}

function command(s: GameState, cmd: Command) {
  dispatchCommand(s, cmd, { automatic: true, prepared: false });
}

export function pickup(s: GameState, c: Consist) {
  const { pickup, clearance } = yard(s);
  const part = occupancy(s).find(
    (o) => o.edgeId === pickup && o.consistId !== c.id,
  );
  if (!part) return;
  const group = s.consists.find((x) => x.id === part.consistId)!;
  if (
    groupBlocked(s, group) ||
    groupPosition(s, group, [pickup], clearance, consistLength(s, c))
  )
    return;
  return readyGroup(s, c, group);
}

function readyGroup(s: GameState, c: Consist, group: Consist) {
  if (
    !group.vehicleIds.every((id) =>
      s.orders.some(
        (o) => o.vehicleId === id && exchangeWagon(s, o) && o.phase === 'ready',
      ),
    )
  )
    return;
  const ids = [...c.vehicleIds, ...group.vehicleIds];
  if (
    !manBrakesUpTo(
      ids.map((id) => s.vehicles[id]),
      consistBrakeRule(s, c),
    )
  )
    return;
  return group;
}

export function goodsGoal(
  s: GameState,
  r: ScheduledRun,
  c: Consist,
): [string, number] {
  if (r.phase === 'pulling')
    return [yard(s).neck, consistLength(s, c) + yard(s).stops.neck];
  if (r.phase === 'collecting') {
    const group = s.consists.find((x) => x.id === r.coachId)!;
    const parts = occupancy(s).filter((o) => o.consistId === group.id);
    return [yard(s).pickup, Math.max(...parts.map((o) => o.high))];
  }
  return [
    r.track,
    exchangeAction(s, r) === 'drop'
      ? yard(s).stops.drop
      : s.network.edges[r.track].geometry.length - yard(s).stops.arrival,
  ];
}

type Phase = (
  s: GameState,
  r: ScheduledRun,
  c: Consist,
  next: ScheduledRun['phase'],
  status: string,
  delay?: number,
) => void;

function collect(s: GameState, r: ScheduledRun, c: Consist, phase: Phase) {
  const consistId = c.id;
  if (r.coachId) {
    command(s, { type: 'couple', consistId, at: 'front' });
    delete r.coachId;
  }
  if (s.vehicles[c.vehicleIds[0]].kind !== 'locomotive')
    command(s, { type: 'reverse', consistId });
  command(s, { type: 'movementMode', consistId, mode: 'train' });
  phase(
    s,
    r,
    c,
    'boarding',
    lineFor(s, r.service).category + ' neu gebildet · Bremsprobe',
    yard(s).delays.test,
  );
}

export function handleGoods(
  s: GameState,
  r: ScheduledRun,
  c: Consist,
  phase: Phase,
) {
  if (r.phase === 'collecting') return collect(s, r, c, phase);
  if (r.phase === 'pulling')
    return phase(
      s,
      r,
      c,
      'collecting',
      'Setzt zurück an die Wagengruppe auf ' + yard(s).pickup.toUpperCase(),
      yard(s).delays.shunt,
    );
  if (exchangeAction(s, r) === 'drop') return drop(s, r, c, phase);
  startPickup(s, r, c, phase);
}
function startPickup(s: GameState, r: ScheduledRun, c: Consist, phase: Phase) {
  const consistId = c.id;
  const offer = pickup(s, c);
  if (!offer)
    return phase(
      s,
      r,
      c,
      'boarding',
      'Keine abholbereite Gruppe auf ' + yard(s).pickup.toUpperCase(),
      yard(s).delays.test,
    );
  command(s, { type: 'movementMode', consistId, mode: 'shunt' });
  r.stops[r.slot] = pickupLabel(s);
  r.coachId = offer.id;
  phase(s, r, c, 'pulling', 'Zieht zur Weiche vor', yard(s).delays.shunt);
}

function drop(s: GameState, r: ScheduledRun, c: Consist, phase: Phase) {
  const consistId = c.id;
  const { core, delays } = yard(s);
  if (c.vehicleIds.length === core)
    return phase(
      s,
      r,
      c,
      'boarding',
      'Betriebshalt ohne Zustellung',
      delays.test,
    );
  command(s, { type: 'movementMode', consistId, mode: 'shunt' });
  const delivery = c.vehicleIds.slice(core);
  const error = setDown(s, c, delivery);
  if (error) throw Error(error);
  command(s, { type: 'movementMode', consistId, mode: 'train' });
  planEconomy(s);
  return phase(
    s,
    r,
    c,
    'boarding',
    dropMessage(s, delivery),
    yard(s).delays.drop,
  );
}

function dropMessage(s: GameState, ids: string[]) {
  const { drop, wagons, loadLabel } = yard(s);
  const track = drop.toUpperCase();
  return ids.some((id) => !wagons.includes(id))
    ? `Fahrzeuglieferung auf ${track} abgestellt`
    : `Leerwagen auf ${track} · zur ${loadLabel}`;
}
