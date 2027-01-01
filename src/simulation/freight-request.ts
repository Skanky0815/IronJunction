import { handover, freightNeighbours } from './level-freight';
import { addFreightTrain, collectStock } from './freight-request-fleet';
import { freightOriginName, type FreightOrigin } from './freight-direction';
import {
  assignmentFor,
  freightLengthLimit,
  transferTrain,
  type StockTransfer,
} from './freight-stock-train';
import { neighbourWait } from './industries';
import { freightBrakeRule } from './freight-brakes';
import { capable, manBrakes, manBrakesUpTo } from './brake-manning';
import { brakeFreightPlan } from './freight-brake-planning';
import { stationOf } from './station-arrival';
import type {
  FreightTraffic,
  FreightWagonSpec,
  GameState,
} from '../shared/types';
import { freightVanId, freightBaggage, visitingFleet } from './freight-fleet';
import {
  planFreightWagons,
  type PlannedFreightWagon,
} from './freight-planning';
import { loadNeighbourOrder } from './economy-wagons';
import { hasFreightCollection } from './freight-ready';
import {
  deliverPurchases,
  pendingPurchases,
  orderedVehicle,
} from './procurement';
import { locomotiveShort, replenish } from './locomotive-classes';
import {
  lineFor,
  serviceEngine,
  type LocomotiveAssignment,
} from './train-services';
import { COUPLER_GAP } from './track';
import { emit } from './engine-events';

type Freight = FreightTraffic;

export function transferBusyReason(s: GameState) {
  if (s.region?.dispatch?.visit)
    return 'Zuerst die laufende Bezirksübergabe abfertigen.';
  const previous = s.freight;
  if (!previous) return null;
  if (
    previous.phase !== 'complete' ||
    s.lineBlocks.some((line) =>
      line.trains.some((train) => train.consistId === previous.consistId),
    )
  )
    return 'Die Übergabe ist bereits angefordert.';
  if (s.time < previous.availableAt)
    return `${locomotiveShort(s.vehicles[previous.locomotiveId])} wird in ${freightOriginName(s, previous.collectionOrigin)} für den nächsten Umlauf vorbereitet.`;
  return null;
}

function checkRequest(s: GameState, origin: FreightOrigin) {
  if (!freightNeighbours(s).includes(origin))
    throw Error('Keine Übergabe von diesem Nachbarn.');
  const reason = transferBusyReason(s);
  if (reason) throw Error(reason);
}

function retireLocomotive(s: GameState, previous: Freight, keep: string) {
  if (previous.locomotiveId !== keep) delete s.vehicles[previous.locomotiveId];
}

function parkPrevious(s: GameState, f: Freight) {
  const old = s.consists.find((c) => c.id === f.consistId)!;
  if (!old.offstage)
    throw Error('Die Übergabelok muss erst vollständig die Strecke räumen.');
  const wagons = old.vehicleIds.filter(
    (id) => id !== f.locomotiveId && id !== freightVanId(s),
  );
  if (wagons.length) {
    const offset =
      s.vehicles[f.locomotiveId].length +
      s.vehicles[freightVanId(s)].length +
      2 * COUPLER_GAP;
    s.consists.push({
      ...old,
      id: `${f.collectionOrigin ?? handover(s)}-${f.visit}`,
      vehicleIds: wagons,
      head: old.head - offset,
      status: `Abgestellt · ${freightOriginName(s, f.collectionOrigin)}`,
    });
  }
  s.consists = s.consists.filter((c) => c !== old);
}

function purchasePlan(
  s: GameState,
  service: ReturnType<typeof serviceEngine>[],
  limit: number,
) {
  const vehicles = [...service],
    purchases = [];
  let length = service.reduce(
    (sum, v, i) => sum + v.length + (i ? COUPLER_GAP : 0),
    0,
  );
  for (const p of pendingPurchases(s)) {
    const v = orderedVehicle(s, p);
    const extra = v.length + COUPLER_GAP;
    if (
      length + extra > limit ||
      !manBrakes([...vehicles, v], freightBrakeRule(s, handover(s)))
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
  const locomotive = serviceEngine(s, lineFor(s, 'freight'), a);
  const base = locomotive.length + freightBaggage(s).length + COUPLER_GAP;
  const limit = freightLengthLimit(s, handover(s));
  const service = [locomotive, freightBaggage(s)];
  const purchases = purchasePlan(s, service, limit);
  const planned = planFreightWagons(s, visit, purchases.length, limit);
  const wagons = brakeFreightPlan(
    s,
    planned,
    service,
    purchases.vehicles,
    limit,
    freightBrakeRule(s, handover(s)),
  );
  const plan = ordinaryPlan(
    locomotive,
    base,
    limit,
    wagons,
    purchases.vehicles.map((v) => v.id),
  );
  requireVisit(s, plan, stationId);
  return plan;
}

function ordinaryPlan(
  locomotive: ReturnType<typeof serviceEngine>,
  base: number,
  limit: number,
  wagons: PlannedFreightWagon[],
  purchaseIds: string[],
) {
  return {
    locomotive,
    base,
    limit,
    wagons,
    purchaseIds,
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
  const fleet = visitingFleet(s, specs, visit);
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
  locomotive: ReturnType<typeof serviceEngine>,
) {
  if (s.vehicles[locomotive.id]) replenish(s.vehicles[locomotive.id]);
  else s.vehicles[locomotive.id] = locomotive;
  s.vehicles[locomotive.id].facing = 1;
  s.vehicles[freightVanId(s)] ??= freightBaggage(s);
  s.vehicles[freightVanId(s)].facing = -1;
}

function inboundBrakemen(
  s: GameState,
  locomotiveId: string,
  ids: string[],
  origin?: FreightOrigin,
) {
  const train = [locomotiveId, freightVanId(s), ...ids].map(
    (id) => s.vehicles[id],
  );
  return (
    manBrakesUpTo(train, freightBrakeRule(s, origin ?? handover(s))) ??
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
  transfer?: StockTransfer;
};

function newState(s: GameState, p: NewState): Freight {
  const previous = s.freight;
  const { locomotiveId, incomingIds, transfer } = p;
  return {
    ...deliverySource(p),
    stationId: p.stationId,
    phase: incomingIds.length ? 'scheduled' : 'waiting',
    consistId: lineFor(s, 'freight').consistId,
    locomotiveId,
    incomingIds,
    brakemen: inboundBrakemen(
      s,
      locomotiveId,
      incomingIds,
      transfer?.neighbourId,
    ),
    wagons: p.specs,
    cooldown: 0,
    waitReason: '',
    visit: p.visit,
    history: previous?.history ?? [],
    enabled: false,
    interval: previous?.interval ?? 1800,
    nextDue: s.time,
    availableAt: s.time,
  };
}

function deliverySource(p: NewState) {
  return (
    p.transfer && {
      collectionOrigin: p.transfer.neighbourId,
      ...(p.transfer.deliveryOnly ? { deliveryOnly: true } : {}),
      ...(p.stockIds.length ? { stockIds: p.stockIds } : {}),
      ...(p.transfer.yardTrack ? { yardTrack: p.transfer.yardTrack } : {}),
    }
  );
}

export function requestFreight(
  s: GameState,
  assignment?: LocomotiveAssignment,
  stationId?: string,
  transfer?: StockTransfer,
) {
  checkRequest(s, transfer?.neighbourId ?? handover(s));
  const station = stationOf(s.network, stationId ?? s.freight?.stationId);
  const visit = (s.freight?.visit ?? 0) + 1;
  const assigned = assignmentFor(s, assignment);
  const plan = transfer
    ? transferTrain(s, transfer, assigned)
    : deliveryPlan(s, visit, assigned, station.id);
  retirePrevious(s, s.freight, plan.locomotive.id);
  prepareService(s, plan.locomotive);
  const { visiting, purchases, incoming } = installDelivery(s, visit, plan);
  addFreightTrain(s, plan.locomotive.id, incoming, transfer?.neighbourId);
  s.freight = newState(s, {
    visit,
    locomotiveId: plan.locomotive.id,
    incomingIds: incoming,
    specs: plan.specs,
    stockIds: plan.stockIds,
    stationId: station.id,
    transfer,
  });
  if (transfer)
    reportStock(s, [...visiting, ...plan.stockIds], visit, purchases.length);
  else reportRequest(s, plan, visit, visiting.length, purchases.length);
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

function reportStock(
  s: GameState,
  ids: string[],
  visit: number,
  purchases: number,
) {
  const loaded = ids.filter((id) => s.vehicles[id].load > 0).length;
  emit(
    s,
    `Übergabe ${visit} aus ${freightOriginName(s, s.freight?.collectionOrigin)}: ${loaded} beladene und ${ids.length - loaded} leere Wagen, ${purchases} gekaufte Fahrzeuge.`,
    'success',
  );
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
  return deliverPurchases(s, visit, length, plan.limit, plan.purchaseIds);
}

function requireVisit(
  s: GameState,
  plan: ReturnType<typeof deliveryPlan>,
  stationId: string,
) {
  const wait = neighbourWait(handover(s), s.time, s);
  if (wait && plan.wagons.length) throw Error(wait);
  if (
    !plan.wagons.length &&
    !plan.purchaseIds.length &&
    !hasFreightCollection(s, plan.base, stationId, plan.locomotive)
  )
    throw Error(
      'Kein Wagenbedarf, keine Fahrzeuglieferung und kein abholbereiter Wagenzug.',
    );
}
