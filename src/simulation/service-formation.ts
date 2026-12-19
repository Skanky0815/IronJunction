import type {
  GameState,
  Network,
  ServiceFormation,
  ServiceId,
  Vehicle,
} from '../shared/types';
import { locomotiveAllowed, locomotiveClass } from './locomotive-classes';
import { wagonClasses, type WagonClass } from './wagon-classes';
import { finishedWagon } from './finished-vehicles';
import { serviceLines } from './train-services';
import { platformStop } from './station-stops';
import { manBrakes } from './brake-manning';
import { trainBrakeRule } from './train-brakemen';
import { purchasedVehicle } from './procurement';
import type { TrainCategory } from './train-categories';

export const FORMATION_SERVICES: ServiceId[] = ['passenger'];
const PLATFORM_TRACKS = ['g0', 'g1'];
const PLATFORM_OVERHANG = 40;

export const wagonClassByKey = (key: string) =>
  wagonClasses.find((c) => c.key === key) ?? null;

export const baggageVan = (c: WagonClass) =>
  c.group === 'Person' && c.loads.includes('Reisegepäck');

export const passengerCoach = (c: WagonClass) =>
  c.group === 'Person' && c.loads.includes('Reisende');

export function platformLength(network: Network) {
  return Math.min(
    ...PLATFORM_TRACKS.map(
      (edge) =>
        Math.abs(
          platformStop(network, 1, edge).distance -
            platformStop(network, -1, edge).distance,
        ) + PLATFORM_OVERHANG,
    ),
  );
}

export function formationLength(f: ServiceFormation) {
  const loco = locomotiveClass(f.locomotive);
  const wagons = f.wagons.map(wagonClassByKey);
  if (!loco || wagons.some((c) => !c)) return null;
  return wagons.reduce((sum, c) => sum + c!.length, loco.length);
}

export function previewVehicle(model: string, index: number) {
  return purchasedVehicle({
    id: `vorlage-${index}`,
    model,
    serial: index,
    time: 0,
    visit: null,
    pickup: null,
  });
}

function previewVehicles(f: ServiceFormation): Vehicle[] {
  return [
    previewVehicle(f.locomotive, 0),
    ...f.wagons.map((key, i) =>
      previewVehicle(wagonClassByKey(key)!.model, i + 1),
    ),
  ];
}

function vehicleIssues(f: ServiceFormation, category: TrainCategory) {
  const loco = locomotiveClass(f.locomotive);
  if (!loco) return ['Lok fehlt oder ist unbekannt.'];
  const issues: string[] = [];
  if (!locomotiveAllowed({ kind: 'locomotive', model: loco.model }, category))
    issues.push(
      `${loco.short} ist für ${category}-Leistungen nicht zugelassen.`,
    );
  for (const key of f.wagons) {
    const c = wagonClassByKey(key);
    if (!c) issues.push(`Unbekannte Wagenbauart ${key}.`);
    else if (!finishedWagon(c)) issues.push(`${c.mark} ist noch nicht fertig.`);
  }
  return issues;
}

function orderIssues(f: ServiceFormation) {
  const [first, ...rest] = f.wagons.map(wagonClassByKey);
  if (!first || !rest.length)
    return ['Mindestens Gepäckwagen und einen Personenwagen einreihen.'];
  const issues: string[] = [];
  if (!baggageVan(first))
    issues.push('Direkt hinter der Lok muss ein Gepäckwagen laufen.');
  for (const c of rest)
    if (c && c.shape !== 'mail' && !passengerCoach(c))
      issues.push(`${c.mark} befördert keine Reisenden.`);
  if (!rest.some((c) => c && passengerCoach(c)))
    issues.push('Mindestens einen Personenwagen mit Reisenden einreihen.');
  return issues;
}

function fitIssues(s: GameState, f: ServiceFormation) {
  const length = formationLength(f)!;
  const room = platformLength(s.network);
  const issues =
    length > room
      ? [
          `Zug ist ${Math.ceil(length)} m lang; der Bahnsteig fasst ${Math.floor(room)} m.`,
        ]
      : [];
  if (!manBrakes(previewVehicles(f), trainBrakeRule(s)))
    issues.push('Bremsprüfung nicht bestanden.');
  return issues;
}

export function formationIssues(
  s: GameState,
  service: ServiceId,
  f: ServiceFormation,
) {
  if (!FORMATION_SERVICES.includes(service))
    return ['Für diese Leistung noch nicht unterstützt.'];
  const category = serviceLines[service].category;
  const issues = [
    ...(f.name.trim() ? [] : ['Name fehlt.']),
    ...vehicleIssues(f, category),
  ];
  if (issues.length) return issues;
  const order = orderIssues(f);
  return order.length ? order : fitIssues(s, f);
}
