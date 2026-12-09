import type {
  CargoDemand,
  GameState,
  IndustryId,
  TransportOrder,
} from '../../shared/types';
import { cargoWaitReason } from '../../simulation/cargo';
import { missingWagons, unassigned } from '../../simulation/economy-assign';
import {
  demandDelivered,
  demandMatched,
} from '../../simulation/economy-demand';
import { EPSILON, available, stock } from '../../simulation/economy-state';
import { finished } from '../../simulation/economy-transport';
import {
  industry,
  siteLabel,
  storeConfig,
  type Hours,
} from '../../simulation/industries';

export const tonnes = (n: number) =>
  `${(Math.round(n * 10) / 10).toLocaleString('de-DE')} t`;

export const route = (t: TransportOrder) =>
  `${industry(t.from).name} → ${industry(t.to).name}`;

export function transportWagons(s: GameState, t: TransportOrder) {
  return s.orders.filter((o) => o.transportId === t.id);
}

function wagonBlocker(s: GameState, t: TransportOrder) {
  const orders = transportWagons(s, t);
  const pending = orders.filter(
    (o) => o.phase === 'pending' || o.phase === 'working',
  );
  const waiting = pending.map((o) => cargoWaitReason(s, o)).find(Boolean);
  if (orders.some((o) => o.phase === 'working') && waiting) return waiting;
  if (pending[0]?.site === 'mine')
    return 'Lok mit offenen Wagen auswählen und Schotterwerk anklicken; Wagen werden einzeln beladen.';
  if (pending.length)
    return `${pending.length} Wagen in die Ladezone am ${siteLabel(pending[0].site)} stellen und abstellen; die Arbeit beginnt nach fünf Minuten von selbst.`;
  if (orders.some((o) => o.phase === 'ready' && o.operation === 'load'))
    return 'Beladene Wagen der Übergabe nach Lindenau mitgeben.';
  return null;
}

export function transportBlocker(s: GameState, t: TransportOrder) {
  if (finished(t)) return null;
  const open = unassigned(t);
  if (open > EPSILON && industry(t.from).external)
    return `${tonnes(open)} kommen beladen mit der nächsten Übergabe aus Lindenau.`;
  const missing = missingWagons(s, t);
  const blocker = wagonBlocker(s, t);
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

export function demandProgress(s: GameState, d: CargoDemand) {
  return {
    matched: demandMatched(s, d),
    delivered: demandDelivered(s, d),
  };
}

export function industryOverview(s: GameState, id: IndustryId) {
  const e = s.economy;
  return {
    demands: e.demands.filter(
      (d) => d.industryId === id && d.status === 'open',
    ),
    inbound: e.transports.filter((t) => t.to === id && !finished(t)),
    outbound: e.transports.filter((t) => t.from === id && !finished(t)),
    offers: industry(id)
      .stores.filter((x) => x.role === 'output')
      .map((x) => ({
        commodity: x.commodity,
        amount: available(s, id, x.commodity),
      })),
  };
}

export function readyForPickup(s: GameState, id: IndustryId) {
  return s.orders.filter(
    (o) => o.from === id && o.phase === 'ready' && o.operation === 'load',
  );
}

const hhmm = (hour: number) => `${String(hour % 24).padStart(2, '0')}:00`;

export function dayHour(time: number) {
  return (((time % 86400) + 86400) % 86400) / 3600;
}

export function hoursState(hours: Hours, time: number) {
  const hour = dayHour(time);
  const current = hours.find(([from, to]) => hour >= from && hour < to);
  if (current) {
    const end = hours.find(([from]) => from === current[1])?.[1] ?? current[1];
    return {
      open: true,
      text:
        end >= 24 && current[0] === 0
          ? 'rund um die Uhr'
          : `bis ${hhmm(end)} Uhr`,
    };
  }
  const starts = hours.map(([from]) => from).sort((a, b) => a - b);
  const next = starts.find((h) => h > hour) ?? starts[0];
  return { open: false, text: `ab ${hhmm(next)} Uhr` };
}
