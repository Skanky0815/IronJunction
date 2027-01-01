import { checkStationOperation } from '../levels/regions/operation';
import { operatingRegion } from '../levels/regions';
import { startForest } from './forest-service';
import type { StationKey } from '../shared/district';
import { districtLevel } from '../levels/network/regional-sites';
import { startStation } from './district';
import { levelData } from '../levels/catalog';
import { stationDefinition } from './world-stations';
import { initializeLevel } from './world';
import { localPassengers } from './region-slots';
import { addLineEngine, openYard } from './port-yard';
import { transferEngine } from './district-deliveries';
import { districtReserve, advanceDistrictFreight } from './district-freight';

export function startRegion(id: StationKey, fixed = true) {
  const source = levelData(id);
  if (source.menu.unfinished) return startStation(id, fixed);
  if (!source.regional) throw Error('Fehlender Betriebsplan · ' + id);
  const level = districtLevel(source);
  const { service, receiving } = source.regional;
  const manual = service.kind === 'manual';
  const s = initializeLevel(
    { ...stationDefinition(id), ...level },
    manual && fixed,
    undefined,
    { fixed },
  );
  checkStationOperation(s, source.regional);
  if (manual) startForest(s);
  if (service.kind === 'scheduled' && fixed) {
    removeOldTrains(s, level);
    localPassengers(s);
  }
  startDistribution(s, !!receiving, !!source.regional.transferStop);
  s.paused = true;
  return s;
}

function startDistribution(
  s: import('../shared/types').GameState,
  receiving: boolean,
  stop: boolean,
) {
  if (receiving) {
    openYard(s);
    addLineEngine(s, transferEngine(operatingRegion(s)).model);
  }
  if (stop)
    s.region!.dispatch = {
      available: s.time,
      ready: s.time + operatingRegion(s).distribution.collectionWindow,
    };
  s.region!.district = districtReserve(s, s);
  advanceDistrictFreight(s, s);
}

function removeOldTrains(
  s: import('../shared/types').GameState,
  level: ReturnType<typeof levelData>,
) {
  const replace = level.duties.flatMap((d) =>
    d.kind === 'turn'
      ? [d.consist]
      : d.kind === 'stop' && d.line
        ? [d.line.consist]
        : [],
  );
  s.consists = s.consists.filter((c) => {
    if (!replace.includes(c.id)) return true;
    for (const v of c.vehicleIds) delete s.vehicles[v];
    return false;
  });
}
