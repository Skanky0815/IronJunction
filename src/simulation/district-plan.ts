import type { DistrictStates, PlannedLeg } from '../shared/district';
import { dayTrains } from './timetable-preview';
import { westhafenDay } from './westhafen-schedule';
import { dayOf, DAY } from './service-day';

export function districtPlan({
  falkenried: f,
  westhafen: w,
  kleinwalde: k,
}: DistrictStates) {
  const trains = dayTrains(f);
  const legs: PlannedLeg[] = [];
  for (const r of westhafenDay(w)) addTrain(legs, trains, r);
  addBranch(legs, k);
  return legs.sort((a, b) => (a.start ?? a.end!) - (b.start ?? b.end!));
}
function addTrain(
  legs: PlannedLeg[],
  trains: ReturnType<typeof dayTrains>,
  r: ReturnType<typeof westhafenDay>[number],
) {
  const through = trains.find(
    (t) => t.service === r.service && t.number === r.number,
  );
  if (!r.counter && r.entry === 'east-in' && through?.plannedDeparture != null)
    legs.push({
      from: 'Falkenried',
      to: 'Westhafen',
      service: r.service,
      number: r.number,
      start: through.plannedDeparture,
      end: r.arrival,
    });
  const number = r.number + Number(r.service === 'passenger' && !r.counter);
  const back = trains.find(
    (t) => t.service === r.service && t.number === number,
  );
  if (r.exit === 'east-out' && back)
    legs.push({
      from: 'Westhafen',
      to: 'Falkenried',
      service: r.service,
      number,
      start: r.departure,
      end: back.plannedArrival,
    });
}
function addBranch(legs: PlannedLeg[], k: DistrictStates['kleinwalde']) {
  const guide = k.network.stations![0].navigation!.guide!;
  const day = dayOf(k.time) * DAY;
  legs.push(
    {
      from: guide.from,
      to: 'Kleinwalde',
      label: guide.inbound,
      end: day + guide.arrival,
    },
    {
      from: 'Kleinwalde',
      to: guide.from,
      label: guide.outbound,
      start: day + guide.departure,
    },
  );
}
