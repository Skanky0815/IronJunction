import { boardCraneOrder } from '../../simulation/point-loading';
import { commodityName } from '../../shared/commodity-name';
import { freightPlan, localDelivery } from '../../simulation/level-freight';
import { exchangeYard } from '../../simulation/level-shunting';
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
import {
  isQuarry,
  industry,
  siteLabel,
  storeConfig,
} from '../../simulation/industries';

export const tonnes = (n: number) =>
  `${(Math.round(n * 10) / 10).toLocaleString('de-DE')} t`;

export const route = (t: TransportOrder, s: GameState) =>
  `${industry(t.from, s).name} → ${industry(t.to, s).name}`;

export function transportWagons(s: GameState, t: TransportOrder) {
  return s.orders.filter((o) => o.transportId === t.id);
}

function localHint(s: GameState, orders: CargoOrder[]) {
  const next = orders.find((o) => o.phase === 'working') ?? orders[0];
  const wagon = s.vehicles[next.vehicleId].number;
  const site = siteLabel(next.site, s);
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

function collectionHint(s: GameState, t: TransportOrder) {
  const exchange = exchangeYard(s);
  if (exchange && exchange.destination === t.to)
    return (
      'Wagen für den Dg nach ' +
      industry(t.to, s).name +
      ' auf ' +
      exchange.pickup.toUpperCase() +
      ' bereitstellen.'
    );
  return (
    freightPlan(s).collectionHint ??
    `Beladene Wagen der Übergabe nach ${industry(t.to, s).name} mitgeben.`
  );
}
function wagonBlocker(s: GameState, t: TransportOrder) {
  const orders = transportWagons(s, t);
  const pending = orders.filter(
    (o) => o.phase === 'pending' || o.phase === 'working',
  );
  const waiting = pending.map((o) => cargoWaitReason(s, o)).find(Boolean);
  const placed = orders.some(
    (o) => o.phase === 'working' || o.parkedAt !== undefined,
  );
  if (placed && waiting) return waiting;
  if (localDelivery(s, t.to) && pending.length) return localHint(s, pending);
  if (pending.some((o) => boardCraneOrder(s, o)))
    return 'Lok angekuppelt lassen und Ladearbeiten starten. Die Lok rückt jeden Wagen zum Holzkran vor.';
  if (pending[0] && isQuarry(s, pending[0].site))
    return 'Lok mit offenen Wagen auswählen und Schotterwerk anklicken; Wagen werden einzeln beladen.';
  if (pending.length && freightPlan(s).placement)
    return placementHint(s, pending[0]);
  if (pending.length)
    return `${pending.length} Wagen in die Ladezone am ${siteLabel(pending[0].site, s)} stellen und abstellen; die Arbeit beginnt nach fünf Minuten von selbst.`;
  if (orders.some((o) => o.phase === 'ready' && o.operation === 'load'))
    return collectionHint(s, t);
  return null;
}

export function transportBlocker(s: GameState, t: TransportOrder) {
  if (finished(t)) return null;
  const open = unassigned(t);
  if (open > EPSILON && t.from === freightPlan(s).pickup)
    return `${tonnes(open)} mit eigener Übergabe in ${industry(t.from, s).name} abholen (10–16 Uhr).`;
  if (open > EPSILON && industry(t.from, s).external)
    return `${tonnes(open)} kommen beladen mit der nächsten Übergabe aus ${industry(t.from, s).name}.`;
  const missing = missingWagons(s, t);
  const blocker = wagonBlocker(s, t);
  const hint = freightPlan(s).shortage?.[t.commodity];
  if (missing && !blocker && hint) return hint;
  if (canAssignTransport(s, t) && assignableWagons(s, t).length && !blocker)
    return 'Passende Leerwagen stehen zur Zuweisung bereit.';
  if (missing && !blocker)
    return `Es fehlen ${missing.count} leere Wagen (${missing.marks.join(', ') || 'keine passende Bauart'}) im Bahnhof.`;
  return blocker;
}

export function transportReason(s: GameState, t: TransportOrder) {
  const d = s.economy.demands.find((x) => x.id === t.demandId);
  const site = d?.kind === 'dispatch' ? t.from : t.to;
  const config = storeConfig(site, t.commodity, s)!;
  const name = industry(site, s).name;
  const now = tonnes(stock(s, site, t.commodity));
  if (d?.kind === 'dispatch')
    return `${name} muss ${commodityName(t.commodity)} abgeben (${now} von ${tonnes(config.capacity)}). Ohne Abholung läuft das Lager voll und die Produktion steht.`;
  const local = !industry(site, s).external;
  return `${name} braucht ${commodityName(t.commodity)} (Bestand ${now}, Mindestbestand ${tonnes(config.minimum)}).${local ? ' Ohne Lieferung droht Rohstoffmangel.' : ''}`;
}

export function readyForPickup(s: GameState, id: IndustryId) {
  return s.orders.filter(
    (o) =>
      o.from === id &&
      ((o.phase === 'ready' && o.operation === 'load') ||
        (localDelivery(s, o.to) &&
          o.operation === 'unload' &&
          o.phase === 'pending' &&
          inZone(s, { ...o, site: industry(o.from, s).siding! }) &&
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

function placementHint(s: GameState, o: CargoOrder) {
  const wagon = s.vehicles[o.vehicleId].number;
  if (o.phase === 'working')
    return (
      wagon + (o.operation === 'load' ? ' wird beladen.' : ' wird entladen.')
    );
  if (o.parkedAt !== undefined)
    return wagon + ' steht bereit und wartet auf die Ladearbeiten.';
  return (
    wagon +
    ' ' +
    (freightPlan(s).placement?.[o.site] ??
      'an ' + siteLabel(o.site, s) + ' abstellen.')
  );
}
