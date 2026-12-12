import { neighbourWait } from './industries';
import { freightBrakeRule } from './freight-brakes';
import { capable, manBrakes, manBrakesUpTo } from './brake-manning';
import { brakeFreightPlan } from './freight-brake-planning';
import { stationOf } from './station-arrival';
import type { FreightTraffic, GameState } from '../shared/types';
import {
  FREIGHT_BAGGAGE,
  freightBaggage,
  visitingFleet,
} from './freight-fleet';
import {
  planFreightWagons,
  type PlannedFreightWagon,
} from './freight-planning';
import { assignWagons } from './economy-assign';
import {
  createWagonOrder,
  loadNeighbourOrder,
  syncCargoVehicle,
} from './economy-wagons';
import { hasFreightCollection } from './freight-ready';
import {
  deliverPurchases,
  pendingPurchases,
  purchasedVehicle,
} from './procurement';
import { locomotiveShort, replenish } from './locomotive-classes';
import {
  serviceLines,
  serviceLocomotive,
  type LocomotiveAssignment,
} from './train-services';
import { COUPLER_GAP } from './track';
import { MAX_VISITING_TRAIN_LENGTH } from './traffic';
import { offstageAt } from './portals';
import { transferPortal } from './freight-phases';
import { emit } from './engine-events';

type Freight = FreightTraffic;

function checkRequest(s: GameState) {
  const previous = s.freight;
  if (previous && previous.phase !== 'complete')
    throw Error('Die Übergabe ist bereits angefordert.');
  if (previous && s.time < previous.availableAt)
    throw Error(
      `${locomotiveShort(s.vehicles[previous.locomotiveId])} wird in Lindenau für den nächsten Umlauf vorbereitet.`,
    );
}

function assignmentFor(s: GameState, assignment?: LocomotiveAssignment) {
  const v = s.freight && s.vehicles[s.freight.locomotiveId];
  if (assignment) return assignment;
  return v
    ? { id: v.id, model: v.model, number: v.number }
    : serviceLines.freight.locomotive;
}

function retireLocomotive(s: GameState, previous: Freight, keep: string) {
  if (previous.locomotiveId !== keep) delete s.vehicles[previous.locomotiveId];
}

function parkPrevious(s: GameState, f: Freight) {
  const old = s.consists.find((c) => c.id === f.consistId)!;
  if (!old.offstage)
    throw Error('Die Übergabelok muss erst vollständig die Strecke räumen.');
  const wagons = old.vehicleIds.filter(
    (id) => id !== f.locomotiveId && id !== FREIGHT_BAGGAGE,
  );
  if (wagons.length) {
    const offset =
      s.vehicles[f.locomotiveId].length +
      s.vehicles[FREIGHT_BAGGAGE].length +
      2 * COUPLER_GAP;
    s.consists.push({
      ...old,
      id: `lindenau-${f.visit}`,
      vehicleIds: wagons,
      head: old.head - offset,
      status: 'Abgestellt · Lindenau',
    });
  }
  s.consists = s.consists.filter((c) => c !== old);
}

function purchasePlan(
  s: GameState,
  service: ReturnType<typeof serviceLocomotive>[],
  limit: number,
) {
  const vehicles = [...service],
    purchases = [];
  let length = service.reduce(
    (sum, v, i) => sum + v.length + (i ? COUPLER_GAP : 0),
    0,
  );
  for (const p of pendingPurchases(s)) {
    const v = purchasedVehicle(p);
    const extra = v.length + COUPLER_GAP;
    if (
      length + extra > limit ||
      !manBrakes([...vehicles, v], freightBrakeRule(s))
    )
      break;
    vehicles.push(v);
    purchases.push(v);
    length += extra;
  }
  return { length, vehicles: purchases };
}

function deliveryPlan(
  s: GameState,
  visit: number,
  a: LocomotiveAssignment,
  stationId: string,
) {
  const locomotive = serviceLocomotive(s.vehicles, serviceLines.freight, a);
  const base = locomotive.length + freightBaggage().length + COUPLER_GAP;
  const limit = Math.min(MAX_VISITING_TRAIN_LENGTH, transferPortal(s).zone);
  const service = [locomotive, freightBaggage()];
  const purchases = purchasePlan(s, service, limit);
  const planned = planFreightWagons(s, visit, purchases.length, limit);
  const wagons = brakeFreightPlan(
    planned,
    service,
    purchases.vehicles,
    limit,
    freightBrakeRule(s),
  );
  const plan = {
    locomotive,
    base,
    limit,
    wagons,
    purchaseCount: purchases.vehicles.length,
  };
  requireVisit(s, plan, stationId);
  return plan;
}

function installWagons(
  s: GameState,
  visit: number,
  plans: PlannedFreightWagon[],
) {
  const fleet = visitingFleet(
    plans.map((p) => p.spec),
    visit,
    s.seed,
  );
  Object.assign(s.vehicles, fleet);
  Object.values(fleet).forEach((v, i) => {
    const p = plans[i];
    const t = s.economy.transports.find((t) => t.id === p.transportId)!;
    if (p.operation === 'unload') loadNeighbourOrder(s, v, t, p.amount);
    else syncCargoVehicle(v, createWagonOrder(s, v, t, p.amount));
  });
  return Object.keys(fleet);
}

function prepareService(
  s: GameState,
  locomotive: ReturnType<typeof serviceLocomotive>,
) {
  if (s.vehicles[locomotive.id]) replenish(s.vehicles[locomotive.id]);
  else s.vehicles[locomotive.id] = locomotive;
  s.vehicles[locomotive.id].facing = 1;
  s.vehicles[FREIGHT_BAGGAGE] ??= freightBaggage();
  s.vehicles[FREIGHT_BAGGAGE].facing = -1;
}

function inboundBrakemen(s: GameState, locomotiveId: string, ids: string[]) {
  const train = [locomotiveId, FREIGHT_BAGGAGE, ...ids].map(
    (id) => s.vehicles[id],
  );
  return (
    manBrakesUpTo(train, freightBrakeRule(s)) ??
    train.filter(capable).map((v) => v.id)
  );
}

function newState(
  s: GameState,
  previous: Freight | undefined,
  visit: number,
  locomotiveId: string,
  incomingIds: string[],
  plans: PlannedFreightWagon[],
  stationId: string,
): Freight {
  return {
    stationId,
    phase: incomingIds.length ? 'scheduled' : 'waiting',
    consistId: 'uebergabe',
    locomotiveId,
    incomingIds,
    brakemen: inboundBrakemen(s, locomotiveId, incomingIds),
    wagons: plans.map((p) => p.spec),
    cooldown: 0,
    waitReason: '',
    visit,
    history: previous?.history ?? [],
    enabled: previous?.enabled ?? false,
    interval: previous?.interval ?? 1800,
    nextDue: s.time,
    availableAt: s.time,
  };
}

function addTrain(s: GameState, locomotiveId: string, incomingIds: string[]) {
  const vehicleIds = [locomotiveId, FREIGHT_BAGGAGE, ...incomingIds];
  const length = vehicleIds.reduce(
    (sum, id, i) => sum + s.vehicles[id].length + (i ? COUPLER_GAP : 0),
    0,
  );
  s.consists.push({
    id: 'uebergabe',
    ...offstageAt(transferPortal(s), length),
    movementMode: 'train',
    vehicleIds,
    target: null,
    speed: 0,
    acceleration: 0,
    stopReason: 'destination',
    status: 'Bereit · Lindenau',
  });
}

export function requestFreight(
  s: GameState,
  assignment?: LocomotiveAssignment,
  stationId?: string,
) {
  checkRequest(s);
  const previous = s.freight;
  const station = stationOf(s.network, stationId ?? previous?.stationId);
  const visit = (previous?.visit ?? 0) + 1;
  const plan = deliveryPlan(s, visit, assignmentFor(s, assignment), station.id);
  if (previous) parkPrevious(s, previous);
  if (previous) retireLocomotive(s, previous, plan.locomotive.id);
  prepareService(s, plan.locomotive);
  assignWagons(s);
  const visiting = installWagons(s, visit, plan.wagons);
  const purchases = installPurchases(s, visit, plan, visiting);
  const incoming = [...visiting, ...purchases];
  addTrain(s, plan.locomotive.id, incoming);
  s.freight = newState(
    s,
    previous,
    visit,
    plan.locomotive.id,
    incoming,
    plan.wagons,
    station.id,
  );
  reportRequest(s, plan, visit, visiting.length, purchases.length);
}

function reportRequest(
  s: GameState,
  plan: ReturnType<typeof deliveryPlan>,
  visit: number,
  wagons: number,
  purchases: number,
) {
  const loaded = plan.wagons.filter((p) => p.operation === 'unload').length;
  emit(
    s,
    `${locomotiveShort(plan.locomotive)} mit Pw · Übergabe ${visit}: ${loaded} beladene und ${wagons - loaded} benötigte Leerwagen, ${purchases} gekaufte Fahrzeuge.`,
    'success',
  );
}

function installPurchases(
  s: GameState,
  visit: number,
  plan: ReturnType<typeof deliveryPlan>,
  visiting: string[],
) {
  const length =
    plan.base +
    visiting.reduce((sum, id) => sum + s.vehicles[id].length + COUPLER_GAP, 0);
  return deliverPurchases(s, visit, length, plan.limit, plan.purchaseCount);
}

function requireVisit(
  s: GameState,
  plan: ReturnType<typeof deliveryPlan>,
  stationId: string,
) {
  const wait = neighbourWait('lindenau', s.time);
  if (wait && plan.wagons.length) throw Error(wait);
  if (
    !plan.wagons.length &&
    !plan.purchaseCount &&
    !hasFreightCollection(s, plan.base, stationId, plan.locomotive)
  )
    throw Error(
      'Kein Wagenbedarf, keine Fahrzeuglieferung und kein abholbereiter Wagenzug.',
    );
}
