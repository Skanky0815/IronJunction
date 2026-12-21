import { activeProfile, cabProfile } from '../shared/cab-profile';
import { validSteam } from './cab-motion';
export { cabAcceleration, tickBoiler } from './cab-motion';
import type { CabAction } from '../shared/protocol';
import type { Command, Consist, GameState } from '../shared/types';
import { ownVehicle } from './prices';
import { automaticConsist } from './freight';
import { cargoBusy } from './cargo';
import { locomotiveConsist, shuntingOrder } from './shunting-plan';
import { reverseDirection, stopConsist } from './engine-consist-commands';
import { moveConsist } from './engine-move';
import { cancelReservation } from './signalling';
import { beginRolling } from './cab-rolling';
import type { CommandOf } from './engine-command-types';

function eligible(s: GameState, c: Consist, id: string) {
  const v = s.vehicles[id];
  return (
    !!cabProfile(v) &&
    ownVehicle(v) &&
    c.vehicleIds.includes(id) &&
    c.vehicleIds.filter((x) => s.vehicles[x].kind === 'locomotive').length ===
      1 &&
    c.movementMode === 'shunt' &&
    !automaticConsist(s, c) &&
    !c.service &&
    !c.quarry &&
    !c.pullOut &&
    !cargoBusy(s, c) &&
    !s.transfers.trips.some(
      (t) => t.locomotiveId === id || t.consistId === c.id,
    )
  );
}
export function canTake(s: GameState, c: Consist, id: string) {
  return (
    !c.speed &&
    !c.uncoupling &&
    !s.consists.some((x) => x.cab) &&
    eligible(s, c, id) &&
    !s.reservations.some((r) => r.consistId === c.id && r.phase === 'set')
  );
}
function take(s: GameState, c: Consist, id: string) {
  if (!canTake(s, c, id))
    throw Error(
      'Nur eine freie eigene Lok mit Führerstand im Stand übernehmen.',
    );
  const o = shuntingOrder(s, id);
  if (
    o &&
    (o.status === 'running' || o.status === 'paused' || o.status === 'ready')
  ) {
    o.status = 'paused';
    o.started = false;
    delete o.wait;
    o.reason = 'Lok übernommen · nach Rückgabe ausdrücklich fortsetzen.';
    o.beforeCab ??= [...c.vehicleIds];
  }
  stopConsist(s, c);
  c.cab = {
    locomotiveId: id,
    direction: 0,
    brake: 100,
    locoBrake: 0,
    throttle: 0,
    drainsOpen: false,
    boilerBar: cabProfile(s.vehicles[id])!.boilerBar,
  };
  parkCab(s, c);
}
export function parkCab(s: GameState, c: Consist) {
  delete c.cab!.rolling;
  c.target = null;
  c.acceleration = 0;
  delete c.signalWait;
  delete c.plan;
  cancelReservation(s, c);
  c.cab!.throttle = 0;
  if (!c.cab!.locoBrake && !c.cab!.brake) c.cab!.brake = 100;
  c.status = 'Angehalten';
}
export function guardCab(c: Consist | undefined, cmd: Command) {
  if (!c?.cab) return;
  if (cmd.type === 'stop') {
    delete c.cab.rolling;
    c.cab.throttle = 0;
    c.cab.brake = 100;
    return;
  }
  if (
    !['cab', 'couple', 'split', 'shuntPermit', 'cancelShunting'].includes(
      cmd.type,
    )
  )
    throw Error('Zuerst die Lok zurückgeben.');
}
function route(
  s: GameState,
  c: Consist,
  a: Extract<CabAction, { kind: 'route' }>,
) {
  if (!c.cab!.direction) throw Error('Zuerst Vor oder Zurück wählen.');
  if (c.target !== null) throw Error('Fahrweg zuerst lösen.');
  const { edgeId, distance } = a;
  moveConsist(
    s,
    c,
    { type: 'move', consistId: c.id, edgeId, distance },
    { automatic: false, prepared: false },
  );
  c.status = 'Ziel gewählt';
}
function stand(s: GameState, c: Consist, a: CabAction) {
  if (c.speed) throw Error('Zuerst anhalten.');
  if (a.kind === 'route') return route(s, c, a);
  if (a.kind === 'clearRoute') return parkCab(s, c);
  if (a.kind === 'return') {
    const o = shuntingOrder(s, c.cab!.locomotiveId);
    if (o?.status === 'paused')
      o.reason = 'Lok zurückgegeben · Fortsetzen prüft den Verband.';
    parkCab(s, c);
    delete c.cab;
    return;
  }
  throw Error('Ungültige Bedienung.');
}
function setDirection(s: GameState, c: Consist, value: number) {
  const cab = c.cab!;
  if (
    !Number.isInteger(value) ||
    Math.abs(value) > activeProfile(s, cab).cutoff
  )
    throw Error('Ungültige Steuerung.');
  const reverse =
    value !== 0 && Math.sign(value) !== s.vehicles[cab.locomotiveId].facing;
  if (reverse && c.speed) return;
  if (!value || reverse) {
    cab.throttle = 0;
    if (!c.speed && c.target !== null) parkCab(s, c);
  }
  if (reverse) reverseDirection(s, c);
  cab.direction = value;
}
function stepLever(
  s: GameState,
  c: Consist,
  a: Extract<CabAction, { kind: 'step' }>,
) {
  const { lever, delta } = a;
  if (![-1, 1].includes(delta)) return;
  const value = c.cab![lever] + delta;
  if (lever === 'direction') {
    if (Math.abs(value) <= activeProfile(s, c.cab!).cutoff)
      setDirection(s, c, value);
  } else if (validPercent(value)) operate(s, c, { kind: lever, value });
}
const validPercent = (n: number) => Number.isInteger(n) && n >= 0 && n <= 100;
function operate(s: GameState, c: Consist, a: CabAction) {
  if (a.kind === 'direction') return setDirection(s, c, a.value);
  if (a.kind === 'step') return stepLever(s, c, a);
  const cab = c.cab!;
  if (a.kind === 'drains') {
    cab.drainsOpen = !cab.drainsOpen;
    return;
  }
  if (a.kind === 'reset') {
    cab.throttle = 0;
    cab.brake = 100;
    return;
  }
  if ((a.kind === 'brake' || a.kind === 'locoBrake') && validPercent(a.value)) {
    cab[a.kind] = a.value;
    if (a.value) cab.throttle = 0;
    return;
  }
  if (a.kind === 'throttle' && validPercent(a.value)) {
    if (a.value && (cab.brake || cab.locoBrake || !cab.direction))
      throw Error('Richtung wählen und beide Bremsen lösen.');
    if (a.value && c.target === null) beginRolling(s, c);
    cab.throttle = a.value;
    return;
  }
  stand(s, c, a);
}
export function controlCab(s: GameState, cmd: CommandOf<'cab'>) {
  const { locomotiveId: id, action } = cmd,
    c = locomotiveConsist(s, id);
  if (!c) throw Error('Lok fehlt.');
  if (action.kind === 'take') return take(s, c, id);
  if (
    c.cab?.locomotiveId !== id ||
    (!['reset', 'return', 'brake', 'locoBrake'].includes(action.kind) &&
      !eligible(s, c, id))
  )
    throw Error('Lok nicht übernommen.');
  operate(s, c, action);
}
export function restoreCab(s: GameState) {
  const active = s.consists.filter((c) => c.cab !== undefined);
  if (!active.length) return s;
  const c = active[0],
    cab = c.cab;
  if (
    active.length !== 1 ||
    !cab ||
    !eligible(s, c, cab.locomotiveId) ||
    !Number.isInteger(cab.direction) ||
    Math.abs(cab.direction) > activeProfile(s, cab).cutoff ||
    !validPercent(cab.brake) ||
    !validPercent(cab.locoBrake) ||
    !validPercent(cab.throttle) ||
    !validSteam(activeProfile(s, cab), cab) ||
    (cab.direction &&
      Math.sign(cab.direction) !== s.vehicles[cab.locomotiveId].facing) ||
    (cab.throttle && !cab.direction) ||
    (cab.rolling !== undefined &&
      (cab.rolling !== true ||
        c.target === null ||
        c.stopReason !== 'destination')) ||
    c.journey ||
    c.reverseGoal ||
    shuntingOrder(s, cab.locomotiveId)?.status === 'running'
  )
    throw Error('Ungültige Loksteuerung.');
  operate(s, c, { kind: 'reset' });
  return s;
}
