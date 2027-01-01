import { VISIT_ENGINE } from '../../simulation/collection-plan';
import { recordArrival } from '../../simulation/timetable';
import { parked } from '../../simulation/level-kit';
import type { TestLevel } from '../kit';
import { startRegion } from '../../simulation/region-start';
import { advanceDistrictFreight } from '../../simulation/district-freight';
import { operatingRegion } from '../../levels/regions';

function afterImports(id: 'westhafen' | 'falkenried') {
  const s = startRegion(id);
  for (const train of s.region!.district!.trains) {
    s.time = train.calls.at(-1)!.time;
    advanceDistrictFreight(s, s);
  }
  s.time += operatingRegion(s).distribution.wait + 1;
  advanceDistrictFreight(s, s);
  return s;
}
function atStop() {
  const s = afterImports('falkenried');
  const trip = s.transfers.trips.find((t) => t.locomotiveId === VISIT_ENGINE)!;
  const c = s.consists.find((c) => c.id === trip.consistId)!;
  s.time = trip.returnAt!;
  recordArrival(s, 'freight', c);
  delete c.train;
  delete c.offstage;
  Object.assign(
    c,
    parked(c.id, c.vehicleIds, 'g4', 220, 'Bereit zum Wagenwechsel'),
  );
  s.transfers.trips = s.transfers.trips.filter((t) => t !== trip);
  return s;
}
export function levels(): TestLevel[] {
  return [
    {
      id: 'region-uebergabe',
      title: {
        name: 'Falkenried',
        kind: 'Übergabe · Wagenwechsel auf Gleis 5',
      },
      build: atStop,
    },
    {
      id: 'region-zugbildung',
      title: {
        name: 'Westhafen',
        kind: 'Übergabe · Eingegangene Dg aufteilen',
      },
      build: () => afterImports('westhafen'),
    },
  ];
}
