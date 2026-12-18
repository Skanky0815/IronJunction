import type { Command, Consist, GameState } from '../shared/types';
import type { WesthafenRun } from '../shared/westhafen-run';
import { throughFleet } from './through-fleet';
import { serviceLines, serviceLocomotive } from './train-services';
import { consistLength, occupancy } from './track';
import { deliverPurchases } from './procurement';
import { offstageAt, portalById } from './portals';
import { parked } from './level-kit';
import { initialEconomy } from './economy-state';
import { deliverToNeighbour, syncCargoVehicle } from './economy-wagons';
import { FALKENRIED } from './westhafen-industries';
import { planEconomy } from './economy';
import { dispatchCommand } from './engine-commands';
import { inboundRun, lineRun, outboundRun, LINE_LENGTHS } from './line-run';
import { manBrakesUpTo } from './brake-manning';
import { consistBrakeRule } from './train-brakemen';

export const DG_CORE = 5;
const wagons = ['dg-wagen-5', 'dg-wagen-6'];

export function goodsTrain(s: GameState) {
  const loco = serviceLocomotive(s.vehicles, serviceLines.goods);
  loco.destination = 'Westhafen';
  const cars = throughFleet('goods', [
    { mark: 'Pwg', cargo: 'Leer', load: 0 },
    { mark: 'G', cargo: 'Stückgut', load: 10, brakeCab: true },
    { mark: 'Sml (Ru)', cargo: 'Schnittholz', load: 14, brakeCab: true },
    { mark: 'G', cargo: 'Getreide', load: 10, brakeCab: true },
    { mark: 'Omk', cargo: 'Leer', load: 0, brakeCab: true },
    { mark: 'Omk', cargo: 'Leer', load: 0, brakeCab: true },
  ]);
  for (const id of wagons) cars[id].destination = 'Westhafen · G5';
  Object.assign(s.vehicles, cars, { [loco.id]: loco });
  const c = parked('goods', [loco.id, ...Object.keys(cars)], 'g5', 0, 'Bereit');
  s.consists.push(c);
  s.economy.industries.push(...initialEconomy(s.time, [FALKENRIED]).industries);
  return c;
}

function eastboundTime(s: GameState, c: Consist) {
  return (
    240 + outboundRun(s, c, 'east-out').seconds + serviceLines.goods.runIn.east
  );
}

function plannedTrain(c: Consist) {
  const loco = serviceLines.goods.locomotive.id;
  const core = c.vehicleIds.filter(
    (id) => !wagons.includes(id) && !id.startsWith('kauf-'),
  );
  if (core[0] !== loco) core.reverse();
  return { ...c, vehicleIds: [...core, ...wagons] };
}

export function goodsTimes(
  s: GameState,
  c: Consist,
  slot: number,
  index: number,
) {
  const west = index % 2 === 0;
  const entry = west ? 'east-in' : 'west-in';
  const train = plannedTrain(c);
  const transit = inboundRun(s, train, entry).seconds + 240;
  const outward = lineRun(s, train, LINE_LENGTHS.lindenau, false).seconds;
  const toFalkenried = eastboundTime(s, train);
  const dwell = west ? 180 : 600;
  const due = west
    ? slot + outward + serviceLines.goods.runIn.west
    : slot - toFalkenried - transit - dwell;
  const arrival = due + transit;
  return {
    entry,
    west,
    local: false,
    due,
    arrival,
    index,
    departure: arrival + dwell,
  } as const;
}

export function attachDeliveries(s: GameState, r: WesthafenRun, c: Consist) {
  const portal = portalById(s.network, r.entry);
  const added = deliverPurchases(s, r.visit, consistLength(s, c), portal.zone);
  if (!added.length) return;
  c.vehicleIds.push(...added);
  Object.assign(c, offstageAt(portal, consistLength(s, c)));
  r.track = 'g5';
}

export function unloadGoods(s: GameState, c: Consist) {
  for (const id of c.vehicleIds.slice(DG_CORE)) {
    const o = s.orders.find((x) => x.vehicleId === id)!;
    deliverToNeighbour(s, o);
    s.orders = s.orders.filter((x) => x !== o);
    syncCargoVehicle(s.vehicles[id], null);
    s.vehicles[id].destination = 'Westhafen · G5';
  }
  planEconomy(s);
}

function command(s: GameState, cmd: Command) {
  dispatchCommand(s, cmd, { automatic: true, prepared: false });
}

function pickup(s: GameState, c: Consist) {
  const parts = occupancy(s).filter(
    (o) => o.edgeId === 'g6' && o.consistId !== c.id,
  );
  if (!parts.length) return;
  const end = Math.max(...parts.map((p) => p.high));
  const group = s.consists.find((x) => x.id === parts[0].consistId)!;
  if (!available(s, group)) return;
  if (parts.some((x) => x.consistId !== group.id || x.low < 40)) return;
  if (end + consistLength(s, c) > s.network.edges.g6.geometry.length - 40)
    return;
  const length = parts.reduce((n, p) => n + p.high - p.low, 0);
  if (Math.abs(length - consistLength(s, group)) > 0.01) return;
  return readyGroup(s, c, group);
}

function available(s: GameState, group: Consist) {
  if (
    group.speed ||
    group.journey ||
    group.target ||
    group.uncoupling ||
    group.quarry
  )
    return;
  if (s.reservations.some((x) => x.consistId === group.id)) return;
  return true;
}

function readyGroup(s: GameState, c: Consist, group: Consist) {
  if (
    !group.vehicleIds.every(
      (id) =>
        wagons.includes(id) &&
        s.orders.some(
          (o) =>
            o.vehicleId === id && o.to === 'falkenried' && o.phase === 'ready',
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
  r: WesthafenRun,
  c: Consist,
): [string, number] {
  if (r.phase === 'pulling') return ['ga', consistLength(s, c) + 60];
  if (r.phase === 'collecting') {
    const group = s.consists.find((x) => x.id === r.coachId)!;
    const parts = occupancy(s).filter((o) => o.consistId === group.id);
    return ['g6', Math.max(...parts.map((o) => o.high))];
  }
  return [
    r.track,
    r.exit === 'west-out' ? 100 : s.network.edges[r.track].geometry.length - 75,
  ];
}

type Phase = (
  s: GameState,
  r: WesthafenRun,
  c: Consist,
  next: WesthafenRun['phase'],
  status: string,
  delay?: number,
) => void;

function collect(s: GameState, r: WesthafenRun, c: Consist, phase: Phase) {
  const consistId = c.id;
  if (r.coachId) {
    command(s, { type: 'couple', consistId, at: 'front' });
    delete r.coachId;
  }
  if (c.vehicleIds[0] !== serviceLines.goods.locomotive.id)
    command(s, { type: 'reverse', consistId });
  command(s, { type: 'movementMode', consistId, mode: 'train' });
  phase(s, r, c, 'boarding', 'Dg neu gebildet · Bremsprobe', 60);
}

export function handleGoods(
  s: GameState,
  r: WesthafenRun,
  c: Consist,
  phase: Phase,
) {
  const consistId = c.id;
  if (r.phase === 'collecting') return collect(s, r, c, phase);
  if (r.phase === 'pulling')
    return phase(
      s,
      r,
      c,
      'collecting',
      'Setzt zurück an die Wagengruppe auf G6',
      10,
    );
  if (r.exit === 'west-out') return drop(s, r, c, phase);
  const offer = pickup(s, c);
  if (!offer)
    return phase(s, r, c, 'boarding', 'Keine abholbereite Gruppe auf G6', 60);
  command(s, { type: 'movementMode', consistId, mode: 'shunt' });
  r.stops[r.slot] = 'G2 → G6';
  r.coachId = offer.id;
  phase(s, r, c, 'pulling', 'Zieht zur Ostweiche vor', 10);
}

function drop(s: GameState, r: WesthafenRun, c: Consist, phase: Phase) {
  const consistId = c.id;
  if (c.vehicleIds.length === DG_CORE)
    return phase(s, r, c, 'boarding', 'Betriebshalt ohne Zustellung', 60);
  command(s, { type: 'movementMode', consistId, mode: 'shunt' });
  const delivery = c.vehicleIds.slice(DG_CORE);
  command(s, { type: 'split', consistId, after: DG_CORE });
  command(s, { type: 'movementMode', consistId, mode: 'train' });
  planEconomy(s);
  return phase(
    s,
    r,
    c,
    'boarding',
    delivery.some((id) => !wagons.includes(id))
      ? 'Fahrzeuglieferung auf G5 abgestellt'
      : 'Leerwagen auf G5 · zur Kohleverladung K2/K3',
    120,
  );
}
