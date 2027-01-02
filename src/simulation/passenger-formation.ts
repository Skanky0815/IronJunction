import { schwerinNumber } from '../shared/schwerin';
import { levelStock } from '../levels/catalog';
import { passengerOrder, type CoachPlan } from '../levels/stock';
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
import { BAGGAGE_CARGO } from './passenger-baggage';
import { passengerStock, coachPlan } from './world-fleet';
import { lineFor, serviceEngine } from './train-services';
import { classAssignment } from './locomotive-assignment';
import { consistLength } from './track';
import { emit } from './engine-events';
import { formationIssues, wagonClassByKey } from './service-formation';

export const PASSENGER_COACHES = passengerOrder.map((u) => u.id);
function coachId(plan: CoachPlan, i: number) {
  return `${plan.prefix}-${i + 1}`;
}
export const coachIdsOf = (
  p: Pick<PassengerTraffic, 'formation'>,
  plan: CoachPlan,
) =>
  p.formation
    ? p.formation.wagons.slice(1).map((_, i) => coachId(plan, i))
    : plan.order.map((unit) => unit.id);
export function passengerIds(
  s: GameState,
  p: Pick<PassengerTraffic, 'formation'> = {},
) {
  const plan = coachPlan(s);
  return [plan.baggage.id, ...coachIdsOf(p, plan)];
}

function serviceWagon(
  owner: string,
  c: WagonClass,
  id: string,
  number: string,
) {
  return wagonVehicle(
    c,
    { id, number, owner },
    {
      ...standardVariant,
      brakeCab: wagonVariantOptions(c).brakeCab.includes(true),
    },
  );
}

export function serviceCargo(c: WagonClass | null) {
  return c?.shape === 'mail' ? 'Post' : 'Reisende';
}

function serviceNumber(coaches: WagonClass[], index: number, serial: number) {
  const c = coaches[index];
  const previous = coaches
    .slice(0, index)
    .filter((other) => other.key === c.key);
  if (c.shape !== 'mail')
    return (
      schwerinNumber(c.key, previous.length + 1) ??
      `${c.mark} ${serial + index}`
    );
  return String((c.key === 'post4u' ? 2874 : 1875) + previous.length);
}

export function formationWagons(s: GameState, f: ServiceFormation): Vehicle[] {
  const plan = coachPlan(s);
  const { passengerDestination: destination = null, coachCondition } =
    levelStock(s);
  const [van, ...coaches] = f.wagons.map((key) => wagonClassByKey(key)!);
  const baggage = formationVan(plan, van, destination);
  return [
    baggage,
    ...coaches.map((c, i) => {
      const id = coachId(plan, i);
      return {
        ...serviceWagon(
          plan.owner,
          c,
          id,
          serviceNumber(coaches, i, plan.serial),
        ),
        condition: coachCondition,
        facing: initialWagonFacing(id, s.seed),
        capacity: c.shape === 'mail' ? c.capacity : plan.capacity,
        load: plan.load,
        cargo: serviceCargo(c),
        destination,
      };
    }),
  ];
}

function standardWagons(s: GameState): Vehicle[] {
  const fleet = passengerStock(s);
  return passengerIds(s).map((id) => fleet[id]);
}

function formationLocomotive(s: GameState, p: PassengerTraffic, model: string) {
  const current = s.vehicles[p.locomotiveId];
  if (current.model === model) return current;
  const line = lineFor(s, 'passenger');
  return serviceEngine(s, line, classAssignment(s, model));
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
    next?.locomotive ?? lineFor(s, 'passenger').locomotive.model,
  );
  const wagons = next ? formationWagons(s, next) : standardWagons(s);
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

function formationVan(
  plan: CoachPlan,
  van: WagonClass,
  destination: string | null,
) {
  return {
    ...serviceWagon(
      plan.owner,
      van,
      plan.baggage.id,
      schwerinNumber(van.key) ?? `${van.mark} · ${plan.baggageNumber}`,
    ),
    facing: plan.baggage.facing ?? (-1 as const),
    condition: plan.baggage.condition ?? 100,
    cargo: BAGGAGE_CARGO,
    load: plan.baggage.load ?? 0,
    capacity: van.capacity,
    destination,
  };
}
