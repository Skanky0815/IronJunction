import type {
  Consist,
  GameState,
  PassengerTraffic,
  ServiceFormation,
  ServiceId,
  Vehicle,
} from '../shared/types';
import type { WagonClass } from './wagon-classes';
import { wagonVehicle } from './wagon-vehicles';
import { standardVariant, wagonVariantOptions } from './vehicle-variants';
import { initialWagonFacing } from './vehicle-orientation';
import { BAGGAGE_CARGO, PASSENGER_BAGGAGE } from './passenger-baggage';
import { passengerFleet } from './world-fleet';
import { serviceLines, serviceLocomotive } from './train-services';
import { classAssignment } from './locomotive-assignment';
import { consistLength } from './track';
import { emit } from './engine-events';
import { formationIssues, wagonClassByKey } from './service-formation';

export const PASSENGER_COACHES = [
  'personenwagen-1',
  'personenwagen-2',
  'personenwagen-4',
  'personenwagen-3',
];
const OWNER = 'Personenverkehr';

export const coachIdsOf = (p: Pick<PassengerTraffic, 'formation'>) =>
  p.formation
    ? p.formation.wagons.slice(1).map((_, i) => `personenwagen-${i + 1}`)
    : PASSENGER_COACHES;

function serviceWagon(c: WagonClass, id: string, number: string) {
  return wagonVehicle(
    c,
    { id, number, owner: OWNER },
    {
      ...standardVariant,
      brakeCab: wagonVariantOptions(c).brakeCab.includes(true),
    },
  );
}

export function serviceCargo(c: WagonClass | null) {
  return c?.shape === 'mail' ? 'Post' : 'Reisende';
}

function serviceNumber(coaches: WagonClass[], index: number) {
  const c = coaches[index];
  if (c.shape !== 'mail') return `${c.mark} ${32101 + index}`;
  const previous = coaches
    .slice(0, index)
    .filter((other) => other.key === c.key);
  return String((c.key === 'post4u' ? 2874 : 1875) + previous.length);
}

export function formationWagons(seed: number, f: ServiceFormation): Vehicle[] {
  const [van, ...coaches] = f.wagons.map((key) => wagonClassByKey(key)!);
  const baggage = {
    ...serviceWagon(van, PASSENGER_BAGGAGE, `${van.mark} · Essen 3786`),
    facing: -1 as const,
    cargo: BAGGAGE_CARGO,
    load: 2,
    capacity: van.capacity,
    destination: 'Westhafen',
  };
  return [
    baggage,
    ...coaches.map((c, i) => {
      const id = `personenwagen-${i + 1}`;
      return {
        ...serviceWagon(c, id, serviceNumber(coaches, i)),
        facing: initialWagonFacing(id, seed),
        capacity: c.shape === 'mail' ? c.capacity : 6,
        load: 3,
        cargo: serviceCargo(c),
        destination: 'Westhafen',
      };
    }),
  ];
}

function standardWagons(s: GameState): Vehicle[] {
  const fleet = passengerFleet(s.vehicles, s.seed);
  return [PASSENGER_BAGGAGE, ...PASSENGER_COACHES].map((id) => fleet[id]);
}

function formationLocomotive(s: GameState, p: PassengerTraffic, model: string) {
  const current = s.vehicles[p.locomotiveId];
  if (current.model === model) return current;
  const line = serviceLines.passenger;
  return serviceLocomotive(s.vehicles, line, classAssignment(s, model));
}

function rebuild(
  s: GameState,
  p: PassengerTraffic,
  c: Consist,
  next: ServiceFormation | null,
) {
  const before = consistLength(s, c);
  const loco = formationLocomotive(
    s,
    p,
    next?.locomotive ?? serviceLines.passenger.locomotive.model,
  );
  const wagons = next ? formationWagons(s.seed, next) : standardWagons(s);
  for (const id of c.vehicleIds) delete s.vehicles[id];
  for (const v of [loco, ...wagons]) s.vehicles[v.id] = v;
  c.vehicleIds = [loco.id, ...wagons.map((v) => v.id)];
  c.head += consistLength(s, c) - before;
  p.locomotiveId = loco.id;
}

export function applyNextFormation(s: GameState, p: PassengerTraffic) {
  const c = s.consists.find((x) => x.id === p.consistId);
  if (p !== s.passenger || !p.nextFormation || !c?.offstage) return;
  const next = p.nextFormation === 'standard' ? null : p.nextFormation;
  rebuild(s, p, c, next);
  if (next) p.formation = next;
  else delete p.formation;
  delete p.nextFormation;
  emit(
    s,
    next
      ? `Personenzug fährt ab jetzt als „${next.name}“.`
      : 'Personenzug fährt wieder in der Standardreihung.',
  );
}

export function assignTrainFormation(
  s: GameState,
  service: ServiceId,
  formation: ServiceFormation | null,
) {
  const p = s.passenger;
  if (service !== 'passenger' || !p)
    throw Error('Zugvorlagen sind vorerst nur dem Personenzug zuweisbar.');
  if (!formation) {
    if (p.formation) p.nextFormation = 'standard';
    else delete p.nextFormation;
    return emit(s, 'Standardreihung für den nächsten Personenzug vorgemerkt.');
  }
  const issue = formationIssues(s, service, formation)[0];
  if (issue) throw Error(issue);
  p.nextFormation = structuredClone(formation);
  emit(
    s,
    `Zugvorlage „${formation.name}“ für den nächsten Personenzug vorgemerkt.`,
  );
}
