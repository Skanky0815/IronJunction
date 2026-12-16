import { addFreightTrain, collectStock } from './freight-request-fleet';
import { freightOriginName, type FreightOrigin } from './freight-direction';
import { freightNeedPlan } from './freight-need-plan';
import { neighbourWait } from './industries';
import { freightBrakeRule } from './freight-brakes';
import { capable, manBrakes, manBrakesUpTo } from './brake-manning';
import { brakeFreightPlan } from './freight-brake-planning';
import { stationOf } from './station-arrival';
import type {
  FreightTraffic,
  FreightWagonSpec,
  GameState,
  NeighbourWagonRequest,
} from '../shared/types';
import {
  FREIGHT_BAGGAGE,
  freightBaggage,
  visitingFleet,
} from './freight-fleet';
import {
  planFreightWagons,
  type PlannedFreightWagon,
} from './freight-planning';
import { loadNeighbourOrder } from './economy-wagons';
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
import { transferPortal } from './freight-phases';
import { emit } from './engine-events';

type Freight = FreightTraffic;

function checkRequest(s: GameState) {
  const previous = s.freight;
  if (
    previous &&
    (previous.phase !== 'complete' ||
      s.lineBlocks.some((line) =>
        line.trains.some((train) => train.consistId === previous.consistId),
      ))
  )
    throw Error('Die Übergabe ist bereits angefordert.');
  if (previous && s.time < previous.availableAt)
    throw Error(
      `${locomotiveShort(s.vehicles[previous.locomotiveId])} wird in ${freightOriginName(previous.collectionOrigin)} für den nächsten Umlauf vorbereitet.`,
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
      status: `Abgestellt · ${freightOriginName(f.collectionOrigin)}`,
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
      !manBrakes([...vehicles, v], freightBrakeRule(s, 'lindenau'))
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
  const limit = freightLengthLimit(s, 'lindenau');
  const service = [locomotive, freightBaggage()];
  const purchases = purchasePlan(s, service, limit);
  const planned = planFreightWagons(s, visit, purchases.length, limit);
  const wagons = brakeFreightPlan(
    planned,
    service,
    purchases.vehicles,
    limit,
    freightBrakeRule(s, 'lindenau'),
  );
  const plan = ordinaryPlan(
    locomotive,
    base,
    limit,
    wagons,
    purchases.vehicles.length,
  );
  requireVisit(s, plan, stationId);
  return plan;
}

function ordinaryPlan(
  locomotive: ReturnType<typeof serviceLocomotive>,
  base: number,
  limit: number,
  wagons: PlannedFreightWagon[],
  purchaseCount: number,
) {
  return {
    locomotive,
    base,
    limit,
    wagons,
    purchaseCount,
    stockIds: [] as string[],
    specs: wagons.map((wagon) => wagon.spec),
  };
}

function installWagons(
  s: GameState,
  visit: number,
  plans: PlannedFreightWagon[],
  specs: FreightWagonSpec[],
) {
  const fleet = visitingFleet(specs, visit, s.seed);
  Object.assign(s.vehicles, fleet);
  Object.values(fleet).forEach((v, i) => {
    const p = plans[i];
    if (p?.operation !== 'unload') return;
    const t = s.economy.transports.find((t) => t.id === p.transportId)!;
    loadNeighbourOrder(s, v, t, p.amount);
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

function inboundBrakemen(
  s: GameState,
  locomotiveId: string,
  ids: string[],
  origin?: FreightOrigin,
) {
  const train = [locomotiveId, FREIGHT_BAGGAGE, ...ids].map(
    (id) => s.vehicles[id],
  );
  return (
    manBrakesUpTo(train, freightBrakeRule(s, origin ?? 'lindenau')) ??
    train.filter(capable).map((v) => v.id)
  );
}

type NewState = {
  visit: number;
  locomotiveId: string;
  incomingIds: string[];
  specs: FreightWagonSpec[];
  stockIds: string[];
  stationId: string;
  yardTrack?: string;
  request?: NeighbourWagonRequest;
};

function newState(s: GameState, p: NewState): Freight {
  const previous = s.freight;
  const { locomotiveId, incomingIds, request } = p;
  return {
    ...deliverySource(p),
    stationId: p.stationId,
    phase: incomingIds.length ? 'scheduled' : 'waiting',
    consistId: 'uebergabe',
    locomotiveId,
    incomingIds,
    brakemen: inboundBrakemen(
      s,
      locomotiveId,
      incomingIds,
      request?.neighbourId,
    ),
    wagons: p.specs,
    cooldown: 0,
    waitReason: '',
    visit: p.visit,
    history: previous?.history ?? [],
    enabled: previous?.enabled ?? false,
    interval: previous?.interval ?? 1800,
    nextDue: s.time,
    availableAt: s.time,
  };
}

function deliverySource(p: NewState) {
  return (
    p.request && {
      collectionOrigin: p.request.neighbourId,
      deliveryOnly: true,
      stockIds: p.stockIds,
      ...(p.yardTrack ? { yardTrack: p.yardTrack } : {}),
    }
  );
}

export function requestFreight(
  s: GameState,
  assignment?: LocomotiveAssignment,
  stationId?: string,
  request?: NeighbourWagonRequest,
  requestedStock?: { ids: string[]; track: string },
) {
  checkRequest(s);
  const station = stationOf(s.network, stationId ?? s.freight?.stationId);
  const visit = (s.freight?.visit ?? 0) + 1;
  const assigned = assignmentFor(s, assignment);
  const plan = request
    ? specialDelivery(s, visit, assigned, request, requestedStock?.ids)
    : deliveryPlan(s, visit, assigned, station.id);
  retirePrevious(s, s.freight, plan.locomotive.id);
  prepareService(s, plan.locomotive);
  const { visiting, purchases, incoming } = installDelivery(s, visit, plan);
  addFreightTrain(s, plan.locomotive.id, incoming, request?.neighbourId);
  s.freight = newState(s, {
    visit,
    locomotiveId: plan.locomotive.id,
    incomingIds: incoming,
    specs: plan.specs,
    stockIds: plan.stockIds,
    yardTrack: requestedStock?.track,
    stationId: station.id,
    request,
  });
  reportRequest(s, plan, visit, visiting.length, purchases.length);
}

function retirePrevious(
  s: GameState,
  previous: Freight | undefined,
  keep: string,
) {
  if (!previous) return;
  parkPrevious(s, previous);
  retireLocomotive(s, previous, keep);
}

function installDelivery(
  s: GameState,
  visit: number,
  plan: ReturnType<typeof deliveryPlan>,
) {
  const visiting = installWagons(s, visit, plan.wagons, plan.specs);
  const purchases = installPurchases(s, visit, plan, visiting);
  collectStock(s, plan.stockIds);
  return {
    visiting,
    purchases,
    incoming: [...visiting, ...purchases, ...plan.stockIds],
  };
}

function specialDelivery(
  s: GameState,
  visit: number,
  assignment: LocomotiveAssignment,
  request: NeighbourWagonRequest,
  stockIds?: string[],
) {
  const locomotive = serviceLocomotive(
    s.vehicles,
    serviceLines.freight,
    assignment,
  );
  const limit = freightLengthLimit(s, request.neighbourId);
  return freightNeedPlan(s, visit, locomotive, limit, request, stockIds);
}

function freightLengthLimit(s: GameState, origin: FreightOrigin) {
  return Math.min(MAX_VISITING_TRAIN_LENGTH, transferPortal(s, origin).zone);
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
