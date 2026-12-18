import { inZone } from '../../simulation/cargo';
import type {
  CargoOrder,
  GameState,
  IndustryId,
  TransportOrder,
} from '../../shared/types';
import {
  assignableWagons,
  canAssignTransport,
} from '../../simulation/wagon-assignment';
import { cargoWaitReason } from '../../simulation/cargo';
import { missingWagons, unassigned } from '../../simulation/economy-assign';
import { EPSILON, stock } from '../../simulation/economy-state';
import { finished } from '../../simulation/economy-transport';
import { industry, siteLabel, storeConfig } from '../../simulation/industries';

export const tonnes = (n: number) =>
  `${(Math.round(n * 10) / 10).toLocaleString('de-DE')} t`;

export const route = (t: TransportOrder) =>
  `${industry(t.from).name} → ${industry(t.to).name}`;

export function transportWagons(s: GameState, t: TransportOrder) {
  return s.orders.filter((o) => o.transportId === t.id);
}

function harbourHint(s: GameState, orders: CargoOrder[]) {
  const next = orders.find((o) => o.phase === 'working') ?? orders[0];
  const wagon = s.vehicles[next.vehicleId].number;
  const site = siteLabel(next.site);
  if (next.phase === 'working')
    return (
      wagon + (next.operation === 'load' ? ' wird beladen.' : ' wird entladen.')
    );
  if (next.parkedAt !== undefined)
    return (
      wagon +
      ' wartet auf ' +
      (next.operation === 'load' ? 'Beladung' : 'Entladung') +
      ' an ' +
      site +
      '.'
    );
  const group = orders.filter((o) => o.site === next.site);
  const label = group.length === 1 ? wagon : group.length + ' Wagen';
  return label + ' an ' + site + ' abstellen und abkuppeln.';
}

function wagonBlocker(s: GameState, t: TransportOrder) {
  const orders = transportWagons(s, t);
  const pending = orders.filter(
    (o) => o.phase === 'pending' || o.phase === 'working',
  );
  const waiting = pending.map((o) => cargoWaitReason(s, o)).find(Boolean);
  if (orders.some((o) => o.phase === 'working') && waiting) return waiting;
  if (t.to === 'g4' && pending.length) return harbourHint(s, pending);
  if (pending[0]?.site === 'mine')
    return 'Lok mit offenen Wagen auswählen und Schotterwerk anklicken; Wagen werden einzeln beladen.';
  if (pending.length && s.network.edges.kwRamp)
    return kleinwaldeHint(s, pending[0]);
  if (pending.length)
    return `${pending.length} Wagen in die Ladezone am ${siteLabel(pending[0].site)} stellen und abstellen; die Arbeit beginnt nach fünf Minuten von selbst.`;
  if (orders.some((o) => o.phase === 'ready' && o.operation === 'load'))
    return s.network.edges.kwRamp
      ? 'Wagen für die Rückfahrt abholen.'
      : 'Beladene Wagen der Übergabe nach Lindenau mitgeben.';
  return null;
}

export function transportBlocker(s: GameState, t: TransportOrder) {
  if (finished(t)) return null;
  const open = unassigned(t);
  if (open > EPSILON && t.from === 'westhafen')
    return `${tonnes(open)} mit eigener Übergabe in Westhafen abholen (10–16 Uhr).`;
  if (open > EPSILON && industry(t.from).external)
    return `${tonnes(open)} kommen beladen mit der nächsten Übergabe aus Lindenau.`;
  const missing = missingWagons(s, t);
  const blocker = wagonBlocker(s, t);
  if (missing && !blocker && s.network.edges.kwRamp)
    return t.commodity === 'Rundholz'
      ? 'Nach dem Entladen den offenen Kohlewagen zum Holzplatz ziehen.'
      : 'Der gedeckte Wagen übernimmt die Kartoffeln nach der Stückgutentladung.';
  if (canAssignTransport(s, t) && assignableWagons(s, t).length && !blocker)
    return 'Passende Leerwagen stehen zur Zuweisung bereit.';
  if (missing && !blocker)
    return `Es fehlen ${missing.count} leere Wagen (${missing.marks.join(', ') || 'keine passende Bauart'}) im Bahnhof.`;
  return blocker;
}

export function transportReason(s: GameState, t: TransportOrder) {
  const d = s.economy.demands.find((x) => x.id === t.demandId);
  const site = d?.kind === 'dispatch' ? t.from : t.to;
  const config = storeConfig(site, t.commodity)!;
  const name = industry(site).name;
  const now = tonnes(stock(s, site, t.commodity));
  if (d?.kind === 'dispatch')
    return `${name} muss ${t.commodity} abgeben (${now} von ${tonnes(config.capacity)}). Ohne Abholung läuft das Lager voll und die Produktion steht.`;
  const local = !industry(site).external;
  return `${name} braucht ${t.commodity} (Bestand ${now}, Mindestbestand ${tonnes(config.minimum)}).${local ? ' Ohne Lieferung droht Rohstoffmangel.' : ''}`;
}

export function readyForPickup(s: GameState, id: IndustryId) {
  return s.orders.filter(
    (o) =>
      o.from === id &&
      ((o.phase === 'ready' && o.operation === 'load') ||
        (o.to === 'g4' &&
          o.operation === 'unload' &&
          o.phase === 'pending' &&
          inZone(s, { ...o, site: industry(o.from).siding! }) &&
          s.consists.some(
            (c) =>
              c.vehicleIds.includes(o.vehicleId) &&
              c.vehicleIds.every((v) => s.vehicles[v].kind === 'wagon'),
          ))),
  );
}

export function dayHour(time: number) {
  return (((time % 86400) + 86400) % 86400) / 3600;
}

function kleinwaldeHint(s: GameState, o: CargoOrder) {
  const wagon = s.vehicles[o.vehicleId].number;
  if (o.phase === 'working')
    return (
      wagon + (o.operation === 'load' ? ' wird beladen.' : ' wird entladen.')
    );
  if (o.site === 'kwCoal' && o.parkedAt === undefined)
    return wagon + ' an die Ladestraße zwischen Holzplatz und Rampe stellen.';
  if (o.parkedAt !== undefined)
    return wagon + ' steht bereit und wartet auf die Ladearbeiten.';
  return (
    wagon +
    (o.site === 'loading'
      ? ' zwischen die Grenzsteine stellen.'
      : ' vollständig an die Rampenkante stellen.')
  );
}
