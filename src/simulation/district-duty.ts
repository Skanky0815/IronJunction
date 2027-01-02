import { operatingRegion } from '../levels/regions';
import { distance } from '../levels/regions/network';
import type { DistrictTrain } from '../shared/district-freight';
import type { Consist, GameState, ServiceKind, Vehicle } from '../shared/types';
import { maintenanceDue } from './maintenance';
import { runSupplies } from './line-supplies';
import { formationVehicles, isGuardVan } from './transfer-formation-rules';
import { consistLength } from './track';
import { wagonClass } from './wagon-classes';
import { exitOrder } from './transfer-pushed';
import { onTransferTrack } from './transfer-staging';
import { outboundLoads } from './region-transfer';
import { coalCraneSites } from './coal-sites';
import { waterCraneSites } from './water-cranes';

export function enteringDistrictTrain(s: GameState, c: Consist) {
  return (
    c.train?.category === 'Dg' &&
    s.transfers.trips.some(
      (trip) => trip.consistId === c.id && trip.phase === 'entering',
    )
  );
}

export function districtDuty(s: GameState, id: string) {
  return s.region?.district?.trains.find(
    (t) => t.visit?.locomotiveId === id && t.visit.completed === undefined,
  );
}

export function dutyOfTrain(s: GameState, c: Consist) {
  return s.region?.district?.trains.find(
    (t) =>
      t.visit &&
      t.visit.completed === undefined &&
      c.vehicleIds.includes(t.visit.locomotiveId),
  );
}

export function returnNumber(s: GameState, t: DistrictTrain) {
  return operatingRegion(s).distribution.imports.find(
    (i) => i.number === t.number,
  )!.returnNumber;
}

export function finishDistrictService(
  s: GameState,
  v: Vehicle,
  kind: ServiceKind,
) {
  if (kind !== 'coal' && kind !== 'water') return;
  const train = districtDuty(s, v.id);
  if (train?.arrived !== undefined) train.visit![kind] = true;
}

export function depotTasks(s: GameState, t: DistrictTrain) {
  const visit = t.visit!;
  const v = s.vehicles[visit.locomotiveId];
  const tasks: string[] = [];
  if (!visit.coal && coalCraneSites(s.network).length)
    tasks.push('Kohle fassen');
  if (!visit.water && waterCraneSites(s.network).length)
    tasks.push('Wasser fassen');
  if (maintenanceDue(v)) tasks.push('Wartung im Schuppen');
  const route = t.calls.map((call) => call.station);
  if (
    !tasks.length &&
    runSupplies(v, distance(operatingRegion(s), route)).short
  )
    tasks.push('Vorräte für den Rückweg ergänzen');
  return tasks;
}

function returnCars(s: GameState, c: Consist, t: DistrictTrain) {
  const { maxLength, maxWagons } = operatingRegion(s).distribution;
  const vehicles = formationVehicles(c.vehicleIds.map((id) => s.vehicles[id]));
  const [engine, van, ...cars] = vehicles;
  if (engine.id !== t.visit!.locomotiveId || !van || !isGuardVan(van))
    return 'Die Dg-Lok an die Spitze und einen Pwg direkt dahinter stellen.';
  if (
    !cars.length ||
    cars.some((v) => wagonClass(v.model)?.group !== 'Güter' || isGuardVan(v))
  )
    return 'Mindestens einen Güterwagen und nur einen Pwg mitnehmen.';
  if (cars.length > maxWagons || consistLength(s, c) > maxLength)
    return `Der Dg darf höchstens ${maxWagons} Güterwagen mitführen und ${maxLength} m lang sein.`;
  const path = t.calls.slice(1, -1).map((call) => call.station);
  if (
    outboundLoads(s, c.vehicleIds).some((o) => !path.includes(o.to)) ||
    cars.some((v) => {
      const to = s.transfers.wagonDestinations[v.id];
      return to && !path.includes(to);
    })
  )
    return 'Nur Leerwagen oder Ausgangsfracht für den Rückweg mitnehmen.';
  return null;
}

export function districtReturnReason(s: GameState, c: Consist, first: string) {
  const t = dutyOfTrain(s, c);
  if (!t) return null;
  if (t.arrived === undefined) return 'Zuerst den Dg einfahren lassen.';
  const peer = t.calls.at(-2)!;
  if (peer.station !== first)
    return 'Dieser Dg fährt zurück über ' + peer.name + '.';
  const why = returnCars(s, c, t);
  if (why || c.train) return why;
  if (!onTransferTrack(s, c))
    return 'Den Dg auf einem Gütergleis bereitstellen.';
  const tasks = depotTasks(s, t);
  if (tasks.length) return 'Im Bw noch ' + tasks.join(', ') + '.';
  if (exitOrder(s, c, first)?.[0] !== t.visit!.locomotiveId)
    return 'Den Dg mit der Zuglok voraus zur Ausfahrt stellen.';
  return null;
}
