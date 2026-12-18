import { signalOccupancy } from '../../simulation/signalling-aspects';
import { signalDesignation, signalName } from '../../shared/signal-labels';
import type { Network } from '../../shared/types';
import { switchLabel } from '../../shared/switch-labels';
import type { GameState } from '../../shared/types';
import { detectedRoutes, routeCatalog } from '../../simulation/detected-routes';
import { lineConflict } from '../../simulation/line-blocks';
import {
  admissionConflict,
  blockedRouteHint,
  reservationConflict,
} from '../../simulation/signalling';
import { routeBox, switchBox } from '../../simulation/signalling-flank';

export type CatalogRoute = ReturnType<typeof routeCatalog>[number];
type DetectedRoute = ReturnType<typeof detectedRoutes>[number];

export const shortTrack = (id: string) =>
  /^g[0-4]$/.test(id)
    ? `Gl${Number(id.slice(1)) + 1}`
    : ({
        lead: 'West',
        approachEast: 'Ost',
        east: 'Ost',
        goodsShed: 'Güterschuppen',
        bwLead: 'Bw',
        shed: 'Schuppen',
        coal: 'Kohle',
        saw: 'Säge',
        sawLead: 'Säge',
        mine: 'Werk',
        mineLead: 'Werk',
        mineSiding: 'Abstell',
      }[id] ?? id);

export function routeStart(network: Network, route: CatalogRoute) {
  const name = (id: string) => {
    const signal = network.signals.find((s) => s.id === id);
    return signal ? signalDesignation(signal) : id;
  };
  return route.partnerSignalId
    ? `${name(route.signalId)}/${name(route.partnerSignalId)}`
    : name(route.signalId);
}

export function routeSwitchLabel(network: Network, route: CatalogRoute) {
  const via = route.path.some((l) => l.edgeId === 'ekwSlip') ? ' über EKW' : '';
  return `${routeStart(network, route)} – ${route.endSignalId ? signalName(network, route.endSignalId) : shortTrack(route.edgeId)}${via}`;
}

function matchesRoute(p: DetectedRoute, route: CatalogRoute) {
  return (
    p.signalId === route.signalId &&
    p.edgeId === route.edgeId &&
    p.path.length === route.path.length &&
    p.path.every(
      (leg, i) =>
        leg.edgeId === route.path[i].edgeId &&
        leg.direction === route.path[i].direction,
    )
  );
}

function pointLabel(state: GameState, p: CatalogRoute['points'][number]) {
  const sw = state.network.switches.find((sw) => sw.id === p.switchId)!;
  return `${switchLabel(state.network, sw.id)} ${p.branch === sw.branches[0] ? '+' : '−'}`;
}

function misalignedPoints(state: GameState, route: CatalogRoute) {
  return route.points
    .map((p) => {
      const sw = state.network.switches.find((sw) => sw.id === p.switchId)!;
      return sw.active === p.branch ? null : pointLabel(state, p);
    })
    .filter(Boolean);
}

function lockReason(
  state: GameState,
  route: CatalogRoute,
  current: DetectedRoute | undefined,
  taken: boolean,
) {
  if (taken) return null;
  if (current)
    return (
      reservationConflict(state, current.reservation) ??
      lineConflict(state, current.reservation, current.path)
    );
  const misaligned = misalignedPoints(state, route);
  return `Weichenlage nicht eingestellt${misaligned.length ? `: ${misaligned.join(', ')} umlegen` : ''}`;
}

function reasonStatus(reason: string) {
  if (reason.includes('Flankenschutz')) return 'FLANKE';
  if (reason.includes('Fahrstraßenkonflikt')) return 'KONFLIKT';
  return reason.includes('Halt angefordert') ? 'SIGNAL' : 'BELEGT';
}

type StatusInput = Pick<
  RouteSwitchModel,
  'existing' | 'active' | 'current' | 'reason' | 'notice'
>;

function routeStatus(m: StatusInput, shared: boolean) {
  if (m.existing?.usedBy) return 'BEFAHREN';
  if (m.existing) return 'GESPERRT';
  if (m.active) return 'IN FAHRT';
  if (!m.current) return 'WEICHEN';
  if (!m.reason && m.notice && shared) return 'RANGIEREN';
  if (!m.reason) return m.notice ? 'BELEGT' : 'FREI';
  return reasonStatus(m.reason);
}

export type RouteSwitchModel = {
  current: DetectedRoute | undefined;
  existing: GameState['preparedRoutes'][number] | undefined;
  active: GameState['reservations'][number] | undefined;
  reason: string | null;
  notice: string | null;
  hint: string | null;
  hold: ReturnType<typeof signalOccupancy>;
  status: string;
};

function findActive(
  state: GameState,
  route: CatalogRoute,
  current: DetectedRoute | undefined,
) {
  return state.reservations.find(
    (r) => current && r.signals.some((a) => a.signalId === route.signalId),
  );
}

export function routeSwitchModel(
  state: GameState,
  route: CatalogRoute,
  detected: DetectedRoute[],
): RouteSwitchModel {
  const current = detected.find((p) => matchesRoute(p, route));
  const existing = state.preparedRoutes.find(
    (p) => p.signalId === route.signalId && p.edgeId === route.edgeId,
  );
  const active = findActive(state, route, current);
  const reason = lockReason(state, route, current, !!(existing || active));
  const notice =
    !reason && !existing && !active && current
      ? admissionConflict(state, current.reservation, current.path)
      : null;
  const hint = notice ? blockedRouteHint(state, route.signalId, notice) : null;
  const hold =
    existing && !existing.usedBy
      ? signalOccupancy(state, route.signalId)
      : null;
  const base = { current, existing, active, reason, notice, hint, hold };
  return { ...base, status: routeStatus(base, !!route.partnerSignalId) };
}

function stateText(m: RouteSwitchModel) {
  if (m.existing?.usedBy)
    return `Befahren durch ${m.existing.usedBy}; bleibt gesperrt bis zum Auflösen (klicken)`;
  if (m.hold) return 'Fahrstraße festgelegt · ' + m.hold.reason;
  if (m.existing) return 'Gesperrt; klicken zum Auflösen';
  if (m.active) return 'Fahrt hat den Fahrweg übernommen';
  return (
    m.reason ??
    (m.hint
      ? `${m.hint} Sperren trotzdem möglich (klicken).`
      : 'Weichenlage erkannt; klicken zum Sperren')
  );
}

export function routeSwitchTitle(
  state: GameState,
  route: CatalogRoute,
  m: RouteSwitchModel,
) {
  const detail = `Signal ${routeStart(state.network, route)} → ${route.endSignalId ? `Signal ${signalName(state.network, route.endSignalId)}` : state.network.edges[route.edgeId].name}`;
  const points = route.points.map((p) => pointLabel(state, p)).join(', ');
  const flank = flankText(state, m);
  return `${detail} · ${points}${flank ? ` · ${flank}` : ''} · ${stateText(m)}`;
}

function flankText(state: GameState, m: RouteSwitchModel) {
  const r = m.existing?.reservation ?? m.current?.reservation;
  if (!r) return '';
  const own = routeBox(state, r);
  const tag = (box: string | null | undefined) =>
    box && own && box !== own ? ` (Zustimmung ${box})` : '';
  const parts = [
    ...r.flankSwitches.map((f) => {
      const sw = state.network.switches.find((x) => x.id === f.switchId)!;
      return `${switchLabel(state.network, sw.id)} ${f.branch === sw.branches[0] ? '+' : '−'}${tag(switchBox(state, sw.id))}`;
    }),
    ...r.flankSignals.map((f) => {
      const box = state.network.signals.find((x) => x.id === f.signalId);
      return `${signalName(state.network, f.signalId)} Halt${tag(box?.interlockingId)}`;
    }),
  ];
  return parts.length ? `Flankenschutz: ${parts.join(', ')}` : '';
}

export function routeSwitchAriaLabel(
  state: GameState,
  route: CatalogRoute,
  m: RouteSwitchModel,
) {
  if (m.existing) return `Vorbereitete Fahrstraße ${m.existing.id} auflösen`;
  return m.current
    ? `Fahrstraße ab ${routeStart(state.network, route)} sperren`
    : `Fahrstraße ${routeStart(state.network, route)} nach ${route.endSignalId ? signalName(state.network, route.endSignalId) : shortTrack(route.edgeId)} nicht eingestellt`;
}
