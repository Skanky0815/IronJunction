import { isSaloon } from '../shared/three-axle-coaches';
import { networkLevel } from '../levels/catalog';
import type {
  GameState,
  Network,
  ServiceFormation,
  ServiceId,
  Vehicle,
} from '../shared/types';
import { locomotiveClass } from './locomotive-classes';
import { wagonClasses, type WagonClass } from './wagon-classes';
import { finishedWagon } from './finished-vehicles';
import { lineFor, lineAllowsEngine, type ServiceLine } from './train-services';
import { platformStop } from './station-stops';
import { manBrakes } from './brake-manning';
import { trainBrakeRule } from './train-brakemen';
import { purchasedVehicle } from './procurement';

export const FORMATION_SERVICES: ServiceId[] = ['passenger'];
export const wagonClassByKey = (key: string) =>
  wagonClasses.find((c) => c.key === key) ?? null;

export const baggageVan = (c: WagonClass) =>
  c.group === 'Person' && c.loads.includes('Reisegepäck');

export const passengerCoach = (c: WagonClass) =>
  c.group === 'Person' && !isSaloon(c.key) && c.loads.includes('Reisende');

export function platformLength(network: Network) {
  const plans = networkLevel(network)?.stock.platforms;
  if (!plans?.length) return 0;
  return Math.min(
    ...plans.map((p) => {
      if ('length' in p) return p.length;
      if ('strip' in p) {
        const strip = network.stations?.[0]?.platforms?.find(
          (x) => x.id === p.strip,
        );
        if (!strip) throw Error('Bahnsteig fehlt: ' + p.strip);
        return strip.east - strip.west;
      }
      return (
        Math.abs(
          platformStop(network, 1, p.track).distance -
            platformStop(network, -1, p.track).distance,
        ) + p.overhang
      );
    }),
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

function vehicleIssues(f: ServiceFormation, line: ServiceLine) {
  const loco = locomotiveClass(f.locomotive);
  if (!loco) return ['Lok fehlt oder ist unbekannt.'];
  const issues: string[] = [];
  if (!lineAllowsEngine(line, { kind: 'locomotive', model: loco.model }))
    issues.push(
      `${loco.short} ist für ${line.category}-Leistungen nicht zugelassen.`,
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
  const line = lineFor(s, service);
  const issues = [
    ...(f.name.trim() ? [] : ['Name fehlt.']),
    ...vehicleIssues(f, line),
  ];
  if (issues.length) return issues;
  const order = orderIssues(f);
  return order.length ? order : fitIssues(s, f);
}
