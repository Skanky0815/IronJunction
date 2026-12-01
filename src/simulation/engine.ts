import {
  lineConflict,
  requestLinePermission,
  takeLinePermission,
  tickLineBlocks,
} from './line-blocks';
import { limitAhead, limitMessage } from './stop-markers';
import { associatedGroundSignals } from './prepared-routes';
import { detectRoute } from './detected-routes';
import { signalHasRoute } from './signalling';
import { driveJourney, tickJourneys } from './journeys';
import { buildPreparedRoute, preparedVehicle } from './prepared-routes';
import { nextClosedSignal } from './signal-stops';
import { configurePassenger, tickPassenger } from './passenger';
import { cargoBusy, startCargo, tickCargo } from './cargo';
import { preparePoints, routeOperator } from './interlocking';
import {
  automaticConsist,
  requestFreight,
  configureFreight,
  readyFreight,
  tickFreight,
} from './freight';
import type { Command, Consist, GameState } from '../shared/types';
import {
  canService,
  SERVICE_DURATION,
  WATER_CAPACITY,
  COAL_CAPACITY,
} from './service';
import {
  COUPLER_GAP,
  consistLength,
  locate,
  pathLength,
  routeTo,
  transitions,
} from './track';
import {
  accelerationLimit,
  brakingDistance,
  integrateMotion,
  speedLimit,
} from './motion';
import {
  acquireReservation,
  makeReservation,
  reservationConflict,
  admissionConflict,
  blockedRouteHint,
  cancelReservation,
  clearance,
  holdReservation,
  switchLockReason,
  signalLocked,
  pruneReservation,
  canReleaseMoving,
} from './signalling';
export const FIXED_DT = 0.05;
export function emit(
  s: GameState,
  message: string,
  kind: 'info' | 'success' | 'warning' = 'info',
) {
  s.events.push({ id: s.nextId++, time: s.time, message, kind });
  s.events = s.events.slice(-40);
}
function powered(s: GameState, c: Consist) {
  return c.vehicleIds.some((id) => s.vehicles[id].kind === 'locomotive');
}
function stopped(s: GameState, c: Consist) {
  if (c.offstage)
    throw Error('Dieser Verband steht außerhalb der Betriebsstelle.');
  if (cargoBusy(s, c)) throw Error('Ladearbeiten zuerst abschließen.');
  if (c.service) throw Error('Versorgung oder Reparatur zuerst abschließen.');
  if (c.speed !== 0 || c.target !== null)
    throw Error('Verband zuerst anhalten.');
  if (s.reservations.some((r) => r.consistId === c.id))
    throw Error('Fahrstraße zuerst manuell auflösen.');
}
function reverse(s: GameState, c: Consist) {
  const length = consistLength(s, c);
  c.head = pathLength(s.network, c.path) - c.head + length;
  c.path = c.path
    .toReversed()
    .map((l) => ({ ...l, direction: l.direction === 1 ? -1 : 1 }));
  c.vehicleIds.reverse();
  for (const id of c.vehicleIds)
    s.vehicles[id].facing = s.vehicles[id].facing === 1 ? -1 : 1;
}
function couple(s: GameState, c: Consist, automatic = false) {
  stopped(s, c);
  if (!powered(s, c)) throw Error('Zum Kuppeln eine Lokomotive auswählen.');
  const front = locate(s.network, c.path, c.head);
  for (const other of s.consists) {
    if (
      other === c ||
      cargoBusy(s, other) ||
      (!automatic && automaticConsist(s, other)) ||
      other.speed !== 0 ||
      other.target !== null ||
      s.reservations.some((r) => r.consistId === other.id)
    )
      continue;
    for (const flip of [false, true]) {
      const copy: Consist = structuredClone(other);
      if (flip) reverseCopy(s, copy);
      const tail = locate(
        s.network,
        copy.path,
        copy.head - consistLength(s, copy),
      );
      if (tail.edgeId !== front.edgeId || tail.direction !== front.direction)
        continue;
      const gap = (tail.distance - front.distance) * front.direction;
      if (gap < 0.8 || gap > 1.3) continue;
      const ownLeg = locate(s.network, c.path, c.head);
      c.path = [
        ...c.path.slice(0, ownLeg.index + 1),
        ...copy.path.slice(tail.index + 1),
      ];
      c.head += gap + consistLength(s, copy);
      c.vehicleIds = [...copy.vehicleIds, ...c.vehicleIds];
      if (flip)
        for (const id of other.vehicleIds)
          s.vehicles[id].facing = s.vehicles[id].facing === 1 ? -1 : 1;
      s.consists = s.consists.filter((x) => x !== other);
      c.status = 'Gekuppelt';
      emit(
        s,
        `${copy.vehicleIds.length} Fahrzeug(e) angekuppelt. Fahrzeugidentitäten bleiben erhalten.`,
        'success',
      );
      return;
    }
  }
  throw Error(
    'Kein kuppelbarer Verband vor der Verbandsspitze. Bis an die Wagen heranfahren (1 m Pufferabstand).',
  );
}
function reverseCopy(s: GameState, c: Consist) {
  c.head = pathLength(s.network, c.path) - c.head + consistLength(s, c);
  c.path = c.path
    .toReversed()
    .map((l) => ({ ...l, direction: l.direction === 1 ? -1 : 1 }));
  c.vehicleIds.reverse();
}
export function applyCommand(
  s: GameState,
  command: Command,
  automatic = false,
  prepared = false,
): void {
  try {
    if (command.type === 'lockDetectedRoute') {
      if (
        s.preparedRoutes.some((p) => p.signalId === command.signalId) ||
        s.reservations.some((r) =>
          r.signals.some((a) => a.signalId === command.signalId),
        )
      )
        throw Error('Diese Fahrstraße ist bereits gesperrt.');
      const route = detectRoute(s, command.signalId);
      if (!route)
        throw Error(
          'Kein durchgehender Fahrweg eingestellt. Weichenlage prüfen.',
        );
      if (command.expectedEdgeId && route.edgeId !== command.expectedEdgeId)
        throw Error(
          'Weichenlage geändert. Angezeigte Fahrstraße erneut prüfen.',
        );
      // Occupied blocks do not prevent locking the route (#16 follow-up):
      // only overlapping vehicles, turnout areas and routes do. The main
      // signal of a train route then stays at Halt until its blocks are free.
      const conflict =
        reservationConflict(s, route.reservation) ??
        lineConflict(s, route.reservation, route.path);
      if (conflict) throw Error(conflict);
      const notice = admissionConflict(s, route.reservation, route.path);
      s.preparedRoutes.push(route);
      for (const message of takeLinePermission(
        s,
        route.reservation,
        route.path,
      ))
        emit(s, message);
      s.network.signals.find((sig) => sig.id === command.signalId)!.enabled =
        false;
      for (const sig of associatedGroundSignals(s, command.signalId))
        sig.enabled = false;
      emit(
        s,
        notice
          ? `Signal ${route.signalId} → ${s.network.edges[route.edgeId].name}: Fahrstraße gesperrt. Hinweis: ${blockedRouteHint(s, route.signalId, notice)}`
          : `Signal ${route.signalId} → ${s.network.edges[route.edgeId].name}: Fahrstraße gesperrt. Jetzt Signal freigeben.`,
        notice ? 'info' : 'success',
      );
      return;
    }
    if (command.type === 'prepareRoute') {
      const previous = s.network.switches.map((sw) => sw.active);
      try {
        if (s.preparedRoutes.some((p) => p.signalId === command.signalId))
          throw Error(
            'Für dieses Signal ist bereits eine Fahrstraße vorbereitet.',
          );
        if (s.interlockingMode === 'automatic')
          preparePoints(
            s,
            preparedVehicle(s, command.signalId),
            command.edgeId,
            command.distance,
          );
        const route = buildPreparedRoute(
          s,
          command.signalId,
          command.edgeId,
          command.distance,
        );
        const conflict =
          reservationConflict(s, route.reservation) ??
          lineConflict(s, route.reservation, route.path);
        if (conflict) throw Error(conflict);
        const notice = admissionConflict(s, route.reservation, route.path);
        s.preparedRoutes.push(route);
        for (const message of takeLinePermission(
          s,
          route.reservation,
          route.path,
        ))
          emit(s, message);
        emit(
          s,
          `${route.id}: Signal ${route.signalId} → ${s.network.edges[route.edgeId].name} festgelegt.${notice ? ` Hinweis: ${blockedRouteHint(s, route.signalId, notice)}` : ''}`,
          notice ? 'info' : 'success',
        );
      } catch (error) {
        s.network.switches.forEach((sw, i) => (sw.active = previous[i]));
        throw error;
      }
      return;
    }
    if (command.type === 'releasePreparedRoute') {
      const route = s.preparedRoutes.find((p) => p.id === command.routeId);
      if (!route) throw Error('Vorbereitete Fahrstraße nicht gefunden.');
      s.preparedRoutes = s.preparedRoutes.filter((p) => p !== route);
      emit(
        s,
        route.usedBy
          ? `${route.id}: befahrene Fahrstraße aufgelöst.`
          : `${route.id}: vorbereitete Fahrstraße aufgelöst.`,
        'success',
      );
      return;
    }
    if (command.type === 'pause') {
      s.paused = !s.paused;
      return;
    }
    if (command.type === 'speed') {
      if (![1, 2, 4, 8].includes(command.speed))
        throw Error('Ungültige Geschwindigkeit.');
      s.speed = command.speed;
      return;
    }
    if (command.type === 'requestLinePermission') {
      if (!['west', 'east'].includes(command.lineId))
        throw Error('Unbekannte Strecke.');
      if (!['inbound', 'outbound'].includes(command.direction))
        throw Error('Ungültige Erlaubnisrichtung.');
      emit(
        s,
        requestLinePermission(s, command.lineId, command.direction),
        'success',
      );
      return;
    }
    if (command.type === 'interlockingMode') {
      if (!['automatic', 'manual'].includes(command.mode))
        throw Error('Ungültige Stellwerksbedienung.');
      if (s.reservations.length || s.preparedRoutes.length)
        throw Error('Vor dem Wechsel alle Fahrstraßen auflösen.');
      s.interlockingMode = command.mode;
      emit(
        s,
        command.mode === 'automatic'
          ? 'Automatisches Stellwerk eingeschaltet.'
          : 'Manuelle Stellwerksbedienung eingeschaltet.',
      );
      return;
    }
    if (command.type === 'freightSchedule') {
      configureFreight(s, command.enabled, command.interval);
      return;
    }
    if (command.type === 'passengerSchedule') {
      configurePassenger(s, command.enabled, command.interval);
      return;
    }
    if (command.type === 'requestFreight') {
      requestFreight(s);
      return;
    }
    if (command.type === 'releaseRoute') {
      const r = s.reservations.find((r) => r.id === command.routeId);
      if (!r) throw Error('Fahrstraße nicht gefunden.');
      const owner = s.consists.find((c) => c.id === r.consistId)!;
      if (!automatic && automaticConsist(s, owner) && !routeOperator(s, owner))
        throw Error('Fahrstraße wird vom Streckendienst bedient.');
      if (r.phase === 'active' || owner.speed > 0) {
        if (!canReleaseMoving(r))
          throw Error('Letzter Wagen muss alle Weichenbereiche räumen.');
        r.released = true;
        emit(
          s,
          `${r.id}: Fahrstraße aufgelöst. Die Fahrterlaubnis bis zum Halt bleibt gesichert.`,
          'success',
        );
        return;
      }
      if (r.phase === 'set' && owner.target !== null) {
        const p = locate(s.network, owner.path, owner.target);
        owner.plan = owner.signalWait
          ? {
              edgeId: owner.signalWait.edgeId,
              distance: owner.signalWait.distance,
            }
          : { edgeId: p.edgeId, distance: p.distance };
        delete owner.signalWait;
        owner.stopReason = 'destination';
      }
      delete owner.journey;
      owner.target = null;
      owner.speed = 0;
      owner.acceleration = 0;
      if (r.phase === 'set') owner.status = 'Fahrstraße aufgelöst';
      cancelReservation(s, owner);
      emit(
        s,
        `${r.id}: Fahrstraße manuell aufgelöst. Belegte Weichen bleiben gesperrt.`,
        'success',
      );
      return;
    }
    if (command.type === 'driveTo') {
      const c = s.consists.find((c) => c.id === command.consistId);
      if (!c || !powered(s, c)) throw Error('Lokomotive auswählen.');
      if (!automatic && automaticConsist(s, c))
        throw Error('Dieser Zug wird vom Streckendienst geführt.');
      if (
        c.offstage ||
        c.speed > 0 ||
        c.target !== null ||
        c.service ||
        cargoBusy(s, c)
      )
        throw Error('Vor neuem Fahrauftrag anhalten und Arbeiten abschließen.');
      const e = s.network.edges[command.edgeId];
      if (
        !e ||
        !Number.isFinite(command.distance) ||
        command.distance < 0 ||
        command.distance > e.geometry.length
      )
        throw Error('Ungültiger Zielpunkt.');
      const path = routeTo(
        s.network,
        locate(s.network, c.path, c.head),
        command.edgeId,
        command.distance,
        true,
      );
      if (!path) throw Error('Ziel in dieser Fahrtrichtung nicht erreichbar.');
      if (
        c.movementMode === 'train' &&
        path.legs.some((l) =>
          ['depot', 'saw', 'mine', 'works'].includes(l.edgeId),
        )
      )
        throw Error('Anschlüsse und Lokstation nur als Rangierfahrt befahren.');
      cancelReservation(s, c);
      delete c.signalWait;
      c.stopReason = 'destination';
      c.journey = { edgeId: command.edgeId, distance: command.distance };
      c.plan = { ...c.journey };
      emit(
        s,
        `Fahrauftrag nach ${e.name}. Lok fährt bei freiem Fahrweg und gültiger Signalfreigabe.`,
      );
      driveJourney(s, c);
      return;
    }
    if (command.type === 'planMove') {
      const c = s.consists.find((c) => c.id === command.consistId);
      if (!c || !powered(s, c)) throw Error('Lokomotive auswählen.');
      if (!automatic && automaticConsist(s, c))
        throw Error('Dieser Zug wird vom Streckendienst geführt.');
      stopped(s, c);
      const e = s.network.edges[command.edgeId];
      if (
        !e ||
        !Number.isFinite(command.distance) ||
        command.distance < 0 ||
        command.distance > e.geometry.length
      )
        throw Error('Ungültiger Zielpunkt.');
      delete c.journey;
      delete c.signalWait;
      c.plan = { edgeId: command.edgeId, distance: command.distance };
      c.status = 'Fahrziel vorgemerkt';
      emit(s, `${e.name}: Fahrziel gewählt. Jetzt Fahrstraße festlegen.`);
      return;
    }
    if (command.type === 'setRoute') {
      const c = s.consists.find((c) => c.id === command.consistId);
      if (!c?.plan) throw Error('Zuerst ein Fahrziel wählen.');
      if (!automatic && automaticConsist(s, c) && !routeOperator(s, c))
        throw Error('Dieser Zug wird vom Streckendienst geführt.');
      stopped(s, c);
      const plan = c.plan;
      const blocked = !automaticConsist(s, c)
        ? nextClosedSignal(s, c, plan.edgeId, plan.distance, true)
        : null;
      const direct = routeTo(
        s.network,
        locate(s.network, c.path, c.head),
        plan.edgeId,
        plan.distance,
      );
      const approach =
        blocked && (s.interlockingMode === 'automatic' || !direct)
          ? blocked
          : null;
      if (approach && approach.ahead <= 5.05) {
        c.signalWait = { signalId: approach.signalId, ...plan };
        c.stopReason = 'signal';
        c.status = `Wartet vor Signal ${approach.signalId}`;
        throw Error(
          `Signal ${approach.signalId}: Halt angefordert. Lok wartet davor.`,
        );
      }
      const actual = approach ?? plan;
      const previousPoints = s.network.switches.map((sw) => sw.active);
      if (s.interlockingMode === 'automatic')
        preparePoints(s, c, actual.edgeId, actual.distance);
      applyCommand(
        s,
        {
          type: 'move',
          consistId: c.id,
          edgeId: actual.edgeId,
          distance: actual.distance,
        },
        automatic || routeOperator(s, c),
        s.interlockingMode === 'manual',
      );
      const r = s.reservations.find((r) => r.consistId === c.id);
      if (!r)
        s.network.switches.forEach((sw, i) => (sw.active = previousPoints[i]));
      if (r && c.target !== null) {
        r.phase = 'set';
        if (approach) {
          c.signalWait = { signalId: approach.signalId, ...plan };
          c.stopReason = 'signal';
        }
        delete c.plan;
        c.status = 'Fahrstraße festgelegt';
        emit(
          s,
          `${r.id} verriegelt. Fahrt kann gestartet oder Fahrstraße aufgelöst werden.`,
        );
      }
      return;
    }
    if (command.type === 'startRoute') {
      const r = s.reservations.find((r) => r.id === command.routeId);
      if (!r || r.phase !== 'set') throw Error('Fahrstraße zuerst festlegen.');
      const c = s.consists.find((c) => c.id === r.consistId)!;
      if (!automatic && automaticConsist(s, c) && !routeOperator(s, c))
        throw Error('Dieser Zug wird vom Streckendienst geführt.');
      const closed = r.signals
        .filter(
          (a) =>
            !s.network.signals.find((signal) => signal.id === a.signalId)
              ?.enabled,
        )
        .sort((a, b) => a.passAt - b.passAt)[0];
      if (closed) {
        if (automaticConsist(s, c))
          throw Error(
            `Signal ${closed.signalId}: vor Fahrtstart auf Fahrt stellen.`,
          );
        const goal = locate(s.network, c.path, r.end),
          stop = closed.passAt - 5;
        const signalWait = {
          signalId: closed.signalId,
          edgeId: goal.edgeId,
          distance: goal.distance,
        };
        if (stop <= c.head + 0.05) {
          c.signalWait = signalWait;
          c.stopReason = 'signal';
          c.target = null;
          c.plan = { edgeId: goal.edgeId, distance: goal.distance };
          c.status = `Wartet vor Signal ${closed.signalId}`;
          cancelReservation(s, c);
          return;
        }
        const proposed = {
          ...c,
          signalWait,
          target: stop,
          stopReason: 'signal' as const,
        };
        const approach = makeReservation(s, proposed);
        approach.phase = 'active';
        const conflict = reservationConflict(s, approach);
        if (conflict) throw Error(conflict);
        Object.assign(c, proposed);
        s.reservations = s.reservations.filter((x) => x !== r);
        s.reservations.push(approach);
        c.status = `Fährt bis Signal ${closed.signalId}`;
        emit(s, `${r.id}: Fahrt bis fünf Meter vor Signal ${closed.signalId}.`);
        return;
      }
      r.phase = 'active';
      c.status = 'Beschleunigt';
      emit(s, `${r.id}: Fahrt gestartet.`);
      return;
    }
    if (command.type === 'signal') {
      const signal = s.network.signals.find((x) => x.id === command.signalId);
      if (!signal) throw Error('Unbekanntes Signal.');
      if (signal.kind === 'distant')
        throw Error(
          `Vorsignal ${signal.id} folgt automatisch ${signal.distantFor}.`,
        );
      if (signalLocked(s, signal.id))
        throw Error(
          `Signal ${signal.id}: Signalhebel durch Fahrstraße verriegelt.`,
        );
      if (
        command.enabled &&
        s.interlockingMode === 'manual' &&
        !signalHasRoute(s, signal.id)
      )
        throw Error('Zuerst den eingestellten Fahrweg als Fahrstraße sperren.');
      signal.enabled = command.enabled;
      emit(
        s,
        `Signal ${signal.id}: ${signal.enabled ? 'Freigabe bei gültiger Fahrstraße angefordert' : 'Halt angefordert'}.`,
      );
      return;
    }
    if (command.type === 'switch') {
      const sw = s.network.switches.find((x) => x.id === command.switchId);
      if (!sw) throw Error('Unbekannte Weiche.');
      const lockReason = switchLockReason(s, sw.id);
      if (lockReason) throw Error(`${sw.id} gesperrt: ${lockReason}.`);
      sw.active =
        sw.active === sw.branches[0] ? sw.branches[1] : sw.branches[0];
      emit(s, `${sw.id} gestellt: ${s.network.edges[sw.active].name}.`);
      return;
    }
    const c = s.consists.find((x) => x.id === command.consistId);
    if (!c) throw Error('Verband nicht gefunden.');
    if (!automatic && automaticConsist(s, c))
      throw Error('Dieser Verband wird vom Streckendienst bedient.');
    if (command.type === 'cargo') {
      stopped(s, c);
      const count = startCargo(s, c);
      delete c.journey;
      emit(s, `Ladearbeiten für ${count} Wagen begonnen.`);
      return;
    }
    if (command.type === 'readyFreight') {
      readyFreight(s, c);
      return;
    }
    if (command.type === 'movementMode') {
      stopped(s, c);
      if (c.movementMode !== command.mode) {
        delete c.journey;
        delete c.signalWait;
        delete c.plan;
      }
      if (!['shunt', 'train'].includes(command.mode))
        throw Error('Ungültige Betriebsart.');
      c.movementMode = command.mode;
      emit(
        s,
        `${command.mode === 'shunt' ? 'Rangierfahrt' : 'Zugfahrt'} gewählt.`,
      );
      return;
    }
    if (command.type === 'service') {
      stopped(s, c);
      delete c.signalWait;
      delete c.plan;
      const reason = canService(s, c, command.kind);
      if (reason) throw Error(reason);
      if (!Object.hasOwn(SERVICE_DURATION, command.kind))
        throw Error('Unbekannte Versorgung.');
      delete c.plan;
      delete c.journey;
      c.service = {
        kind: command.kind,
        remaining: SERVICE_DURATION[command.kind],
      };
      c.status =
        command.kind === 'coal'
          ? 'Bekohlung'
          : command.kind === 'water'
            ? 'Wasserfassen'
            : 'Reparatur';
      emit(s, `${c.status} im Lokschuppen begonnen.`);
      return;
    }
    if (command.type === 'stop') {
      const continuous = !!c.journey;
      delete c.signalWait;
      delete c.plan;
      delete c.journey;
      if (c.target === null) {
        c.status = 'Fahrauftrag abgebrochen';
        c.stopReason = 'manual';
        return;
      }
      c.target = Math.min(c.target, c.head + brakingDistance(c.speed));
      if (continuous) {
        const end = locate(s.network, c.path, c.target);
        c.journey = { edgeId: end.edgeId, distance: end.distance };
      }
      c.stopReason = 'manual';
      c.status = c.speed > 0 ? 'Betriebsbremsung' : 'Angehalten';
      // Do not release the reserved braking corridor while still rolling.
      // Excess route resources are withdrawn only after standstill.
      if (c.speed === 0) {
        c.target = null;
        c.acceleration = 0;
        if (continuous) {
          delete c.journey;
          cancelReservation(s, c);
        } else holdReservation(s, c);
      }
      return;
    }
    if (command.type === 'reverse') {
      stopped(s, c);
      delete c.signalWait;
      delete c.plan;
      delete c.journey;
      reverse(s, c);
      c.status = 'Richtung gewechselt';
      emit(s, 'Fahrtrichtung gewechselt.');
      return;
    }
    if (command.type === 'split') {
      stopped(s, c);
      delete c.signalWait;
      delete c.plan;
      if (
        !Number.isInteger(command.after) ||
        command.after < 1 ||
        command.after >= c.vehicleIds.length
      )
        throw Error('Trennstelle muss zwischen zwei Fahrzeugen liegen.');
      delete c.journey;
      const leading = c.vehicleIds.slice(0, command.after),
        trailing = c.vehicleIds.slice(command.after);
      const offset = leading.reduce(
        (n, id) => n + s.vehicles[id].length + COUPLER_GAP,
        0,
      );
      s.consists.push({
        movementMode: c.movementMode,
        id: `c${s.nextId++}`,
        vehicleIds: trailing,
        path: structuredClone(c.path),
        head: c.head - offset,
        target: null,
        speed: 0,
        status: 'Abgestellt',
        acceleration: 0,
        stopReason: 'destination',
      });
      c.vehicleIds = leading;
      c.status = 'Geteilt';
      emit(
        s,
        `${trailing.length} Fahrzeug(e) abgekuppelt und abgestellt.`,
        'success',
      );
      return;
    }
    if (command.type === 'couple') {
      delete c.signalWait;
      delete c.plan;
      couple(s, c, automatic);
      delete c.journey;
      return;
    }
    if (command.type === 'move') {
      if (!powered(s, c))
        throw Error('Dieser Verband benötigt eine Lokomotive.');
      stopped(s, c);
      const edge = s.network.edges[command.edgeId];
      if (
        !edge ||
        !Number.isFinite(command.distance) ||
        command.distance < 0 ||
        command.distance > edge.geometry.length
      )
        throw Error('Ungültiger Zielpunkt.');
      const originalGoal = {
        edgeId: command.edgeId,
        distance: command.distance,
      };
      const signalStop =
        !prepared && !automaticConsist(s, c)
          ? nextClosedSignal(s, c, command.edgeId, command.distance)
          : null;
      if (signalStop && signalStop.ahead <= 5.05) {
        c.signalWait = { signalId: signalStop.signalId, ...originalGoal };
        c.plan = originalGoal;
        c.stopReason = 'signal';
        c.status = `Wartet vor Signal ${signalStop.signalId}`;
        throw Error(
          `Signal ${signalStop.signalId}: Halt angefordert. Lok wartet davor.`,
        );
      }
      const destination = signalStop ?? originalGoal;
      const front = locate(s.network, c.path, c.head);
      const route = routeTo(
        s.network,
        front,
        destination.edgeId,
        destination.distance,
      );
      if (!route || route.distance < 0.05)
        throw Error(
          'Kein gültiger Fahrweg. Weichenstellung und Fahrtrichtung prüfen.',
        );
      const proposed: Consist = {
        ...c,
        path: [...c.path.slice(0, front.index), ...route.legs],
        target: c.head + route.distance,
      };
      if (
        c.movementMode === 'train' &&
        route.legs.some((l) =>
          ['depot', 'saw', 'mine', 'works'].includes(l.edgeId),
        )
      )
        throw Error(
          'Lokstation, Ausziehgleis und Anschlüsse nur als Rangierfahrt befahren.',
        );
      const limit = limitAhead(
        s,
        proposed.path,
        c.head,
        proposed.target!,
        c.movementMode,
      );
      if (limit) throw Error(limitMessage(limit.marker));
      const free = clearance(s, proposed);
      if (c.movementMode === 'train' && free < route.distance - 1e-7)
        throw Error(
          'Zugfahrstraße benötigt einen freien Fahrweg. Zum Heranfahren an Wagen Rangierfahrt wählen.',
        );
      proposed.stopReason =
        free < route.distance - 1e-7
          ? 'occupied'
          : signalStop
            ? 'signal'
            : 'destination';
      proposed.target = c.head + Math.min(route.distance, free);
      if (proposed.target - c.head < 1e-7)
        throw Error('Kein freier Fahrweg vor der Verbandsspitze.');
      acquireReservation(s, proposed, prepared); // Atomic: a rejection leaves path and target unchanged.
      Object.assign(c, proposed);
      if (signalStop && c.stopReason === 'signal')
        c.signalWait = { signalId: signalStop.signalId, ...originalGoal };
      else delete c.signalWait;
      delete c.plan;
      c.status = 'Beschleunigt';
      emit(s, `Fahrauftrag: ${edge.name}.`);
    }
  } catch (error) {
    emit(
      s,
      error instanceof Error ? error.message : 'Befehl fehlgeschlagen.',
      'warning',
    );
  }
}
export function tick(s: GameState, dt = FIXED_DT) {
  if (s.paused) return;
  s.time += dt;
  for (const message of tickLineBlocks(s)) emit(s, message, 'success');
  for (const message of tickCargo(s, dt)) emit(s, message, 'success');
  for (const c of s.consists) {
    if (c.service) {
      c.service.remaining = Math.max(0, c.service.remaining - dt);
      if (c.service.remaining <= 1e-7) {
        const v =
          s.vehicles[
            c.vehicleIds.find((id) => s.vehicles[id].kind === 'locomotive')!
          ];
        if (c.service.kind === 'coal') v.fuel = COAL_CAPACITY;
        if (c.service.kind === 'water') v.water = WATER_CAPACITY;
        if (c.service.kind === 'repair') v.condition = 100;
        delete c.service;
        c.status = 'Lokdienst abgeschlossen';
        emit(
          s,
          'Lokdienst abgeschlossen. Lok wieder einsatzbereit.',
          'success',
        );
      }
      continue;
    }
    if (
      c.target === null ||
      !s.reservations.some((r) => r.consistId === c.id && r.phase === 'active')
    )
      continue;
    const remaining = c.target - c.head;
    const motion = integrateMotion(
      c.speed,
      remaining,
      speedLimit(s, c),
      accelerationLimit(s, c),
      dt,
    );
    const free = clearance(s, c);
    let boundary = 0,
      invalid = false;
    for (let i = 0; i < c.path.length - 1; i++) {
      boundary += s.network.edges[c.path[i].edgeId].geometry.length;
      if (
        boundary >= c.head - 1e-8 &&
        boundary <= c.head + motion.distance &&
        !transitions(s.network, c.path[i]).some(
          (l) =>
            l.edgeId === c.path[i + 1].edgeId &&
            l.direction === c.path[i + 1].direction,
        )
      )
        invalid = true;
    }
    const reserved = s.reservations.some(
      (r) => r.consistId === c.id && r.end >= c.target! - 1e-7,
    );
    if (invalid || !reserved || motion.distance > free + 1e-6) {
      // Fail-closed invariant guard. Accepted, reserved orders never reach this
      // branch; normal stops always use the continuous service-brake profile.
      c.target = null;
      c.speed = 0;
      c.acceleration = 0;
      delete c.journey;
      c.status = 'Sicherungshalt';
      holdReservation(s, c);
      emit(
        s,
        'Sicherungshalt: Fahrweg oder Reservierung nicht mehr gültig.',
        'warning',
      );
      continue;
    }
    c.head += motion.distance;
    const authority = s.reservations.find((r) => r.consistId === c.id)!;
    pruneReservation(s, c, authority);
    c.speed = motion.speed;
    c.acceleration = motion.acceleration;
    c.status =
      c.stopReason === 'manual'
        ? 'Betriebsbremsung'
        : motion.acceleration < -0.001
          ? 'Bremst'
          : motion.acceleration > 0.001
            ? 'Beschleunigt'
            : c.movementMode === 'train'
              ? 'Zugfahrt'
              : 'Rangierfahrt';
    for (const id of c.vehicleIds) {
      s.vehicles[id].mileage += motion.distance / 1000;
      s.vehicles[id].operatingHours += dt / 3600;
      if (s.vehicles[id].kind === 'locomotive') {
        s.vehicles[id].fuel = Math.max(
          0,
          s.vehicles[id].fuel - motion.distance * 0.01,
        );
        s.vehicles[id].water = Math.max(
          0,
          s.vehicles[id].water - motion.distance * 0.08,
        );
        s.vehicles[id].condition = Math.max(
          0,
          s.vehicles[id].condition - motion.distance * 0.00001,
        );
      }
    }

    if (c.target - c.head <= 1e-7 && c.speed <= 1e-7) {
      c.head = c.target;
      c.target = null;
      c.speed = 0;
      c.acceleration = 0;
      const continuous = !!c.journey;
      if (authority.released || continuous) cancelReservation(s, c);
      else holdReservation(s, c);
      if (c.stopReason === 'signal' && c.signalWait)
        c.plan = {
          edgeId: c.signalWait.edgeId,
          distance: c.signalWait.distance,
        };
      if (continuous && c.stopReason !== 'signal') delete c.journey;
      c.status =
        c.stopReason === 'signal'
          ? c.signalWait
            ? `Wartet vor Signal ${c.signalWait.signalId}`
            : 'Wartet auf Weiterfahrt'
          : c.stopReason === 'occupied'
            ? 'Halt vor belegtem Gleis'
            : c.stopReason === 'manual'
              ? 'Angehalten'
              : 'Ziel erreicht';
      emit(
        s,
        c.stopReason === 'signal'
          ? c.signalWait
            ? `Halt vor Signal ${c.signalWait.signalId}. Ziel bleibt vorgemerkt.`
            : 'Signalhalt. Fahrauftrag bleibt vorgemerkt.'
          : c.stopReason === 'occupied'
            ? 'Halt vor Fahrzeugen. Kuppeln ist jetzt möglich.'
            : c.stopReason === 'manual'
              ? 'Betriebsbremsung abgeschlossen.'
              : continuous
                ? 'Zielpunkt erreicht. Fahrauftrag abgeschlossen.'
                : 'Zielpunkt erreicht. Fahrstraße bitte auflösen.',
        c.stopReason === 'occupied' ? 'info' : 'success',
      );
    }
  }
  if (s.interlockingMode === 'automatic')
    for (const c of s.consists) {
      if (
        c.journey ||
        !c.signalWait ||
        c.stopReason !== 'signal' ||
        c.target !== null ||
        c.service ||
        cargoBusy(s, c) ||
        automaticConsist(s, c)
      )
        continue;
      if (
        !s.network.signals.find(
          (signal) => signal.id === c.signalWait!.signalId,
        )?.enabled
      )
        continue;
      const goal = {
        edgeId: c.signalWait.edgeId,
        distance: c.signalWait.distance,
      };
      cancelReservation(s, c);
      c.plan = goal;
      const previousEvents = [...s.events],
        previousId = s.nextId;
      applyCommand(s, { type: 'setRoute', consistId: c.id });
      const r = s.reservations.find((r) => r.consistId === c.id);
      if (r?.phase === 'set')
        applyCommand(s, { type: 'startRoute', routeId: r.id });
      else {
        const reason = s.events.at(-1)?.message ?? 'Fahrweg prüfen.';
        s.events = previousEvents;
        s.nextId = previousId;
        const status = `Wartet: ${reason}`;
        if (c.status !== status) {
          c.status = status;
          emit(s, status);
        }
      }
    }
  tickJourneys(s);
  tickFreight(s, dt);
  tickPassenger(s, dt);
}
