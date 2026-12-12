import { signalName } from '../shared/signal-labels';
import { switchLabel } from '../shared/switch-labels';
import type { GameState, RouteReservation, Switch } from '../shared/types';
import { routeLabel } from './labels';
import { allReservations, otherReservations } from './signalling-conflicts';

function position(sw: Switch, branch: string) {
  return branch === sw.branches[0] ? '+' : '−';
}

function consent(s: GameState, r: RouteReservation, boxId: string | null) {
  const own = routeBox(s, r);
  if (!boxId || !own || boxId === own) return '';
  return ` (Zustimmung ${boxId})`;
}

export function routeBox(s: GameState, r: RouteReservation) {
  const prepared = s.preparedRoutes.find((p) => p.reservation === r);
  const signalId = prepared?.signalId ?? r.signals[0]?.signalId;
  return (
    s.network.signals.find((sig) => sig.id === signalId)?.interlockingId ?? null
  );
}

export function switchBox(s: GameState, switchId: string) {
  return (
    s.network.interlockings.find((b) => b.switchIds.includes(switchId))?.id ??
    null
  );
}

function flankSwitchConflict(s: GameState, r: RouteReservation) {
  const others = otherReservations(s, r.consistId);
  for (const lock of r.flankSwitches) {
    const sw = s.network.switches.find((x) => x.id === lock.switchId)!;
    const note = consent(s, r, switchBox(s, sw.id));
    if (sw.active !== lock.branch)
      return `Flankenschutz: ${switchLabel(s.network, sw.id)} in Lage ${position(sw, lock.branch)} stellen${note}.`;
    const other = others.find(
      (o) =>
        o.switches.some(
          (l) => l.switchId === sw.id && l.branch !== lock.branch,
        ) ||
        o.flankSwitches.some(
          (l) => l.switchId === sw.id && l.branch !== lock.branch,
        ),
    );
    if (other)
      return `${switchLabel(s.network, sw.id)}: Flankenschutz widerspricht ${routeLabel(s, other)}${note}.`;
  }
  return null;
}

function protectedByOthers(s: GameState, r: RouteReservation) {
  for (const other of otherReservations(s, r.consistId)) {
    const sw = r.switches.find((l) =>
      other.flankSwitches.some(
        (f) => f.switchId === l.switchId && f.branch !== l.branch,
      ),
    );
    if (sw)
      return `${switchLabel(s.network, sw.switchId)}: Flankenschutz für ${routeLabel(s, other)}.`;
    const signal = r.signals.find((a) =>
      other.flankSignals.some((f) => f.signalId === a.signalId),
    );
    if (signal)
      return `Signal ${signalName(s.network, signal.signalId)}: Flankenschutz für ${routeLabel(s, other)}.`;
  }
  return null;
}

function flankSignalConflict(s: GameState, r: RouteReservation) {
  for (const lock of r.flankSignals) {
    const signal = s.network.signals.find((x) => x.id === lock.signalId);
    const note = consent(s, r, signal?.interlockingId ?? null);
    const other = otherReservations(s, r.consistId).find((o) =>
      o.signals.some((a) => a.signalId === lock.signalId),
    );
    if (other)
      return `Flankenschutz: Signal ${signalName(s.network, lock.signalId)} wird von ${routeLabel(s, other)} benötigt${note}.`;
  }
  return null;
}

export function flankConflict(s: GameState, r: RouteReservation) {
  return (
    flankSwitchConflict(s, r) ??
    flankSignalConflict(s, r) ??
    protectedByOthers(s, r)
  );
}

export function signalFlankReason(s: GameState, signalId: string) {
  const route = allReservations(s).find((r) =>
    r.flankSignals.some((f) => f.signalId === signalId),
  );
  return route ? `Flankenschutz für Fahrstraße ${routeLabel(s, route)}` : null;
}
