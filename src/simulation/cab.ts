import { cabRadio, validRequest, review } from './cab-radio';
import { brakeSetting, validBrakes } from './cab-brakes';
import { activeProfile, cabProfile } from '../shared/cab-profile';
import { validSteam } from './cab-motion';
export { cabAcceleration, tickBoiler } from './cab-motion';
import type { CabAction } from '../shared/protocol';
import type { Cab, Command, Consist, GameState } from '../shared/types';
import { ownVehicle } from './prices';
import { automaticConsist } from './freight';
import { cargoBusy } from './cargo';
import { locomotiveConsist, shuntingOrder } from './shunting-plan';
import { reverseDirection, stopConsist } from './engine-consist-commands';
import { moveConsist } from './engine-move';
import { parkCab } from './cab-stop';
export { parkCab } from './cab-stop';
import { working } from './locomotive-condition';
import { validCondensate } from './locomotive-damage';
import { acceptRescue, rescueWaits } from './rescue-arrival';
import { beginRolling } from './cab-rolling';
import type { CommandOf } from './engine-command-types';

function eligible(s: GameState, c: Consist, id: string) {
  const v = s.vehicles[id];
  return (
    !!cabProfile(v) &&
    ownVehicle(v) &&
    c.vehicleIds.includes(id) &&
    !c.vehicleIds.some((x) => x !== id && working(s.vehicles[x])) &&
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
    working(s.vehicles[id]) &&
    (eligible(s, c, id) || rescueWaits(s, c, id)) &&
    !s.reservations.some((r) => r.consistId === c.id && r.phase === 'set')
  );
}
function take(s: GameState, c: Consist, id: string) {
  if (!canTake(s, c, id))
    throw Error(
      'Nur eine freie eigene Lok mit Führerstand im Stand übernehmen.',
    );
  if (rescueWaits(s, c, id)) acceptRescue(s, c);
  pauseOrder(s, c, id);
  stopConsist(s, c);
  assignCab(s, c, id);
}
function pauseOrder(s: GameState, c: Consist, id: string) {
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
}
function assignCab(s: GameState, c: Consist, id: string) {
  const profile = cabProfile(s.vehicles[id])!;
  c.cab = {
    locomotiveId: id,
    direction: 0,
    brake: 100,
    locoBrake: 0,
    throttle: 0,
    drainsOpen: false,
    boilerBar: profile.boilerBar,
    pipeBar: profile.brakes.pipeBar - profile.brakes.serviceDropBar,
    trainBar: profile.brakes.cylinderBar,
    directBar: 0,
  };
  parkCab(s, c);
}
export function guardCab(c: Consist | undefined, cmd: Command) {
  if (!c?.cab) return;
  if (c.cab.request && (cmd.type === 'couple' || cmd.type === 'split'))
    throw Error('Fahrwunsch zuerst zurücknehmen.');
  if (cmd.type === 'stop') {
    delete c.cab.request;
    delete c.cab.rolling;
    delete c.cab.mapTarget;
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
  delete c.cab!.request;
  c.cab!.mapTarget = true;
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
    if (!c.speed && c.target !== null && (reverse || !cab.request))
      parkCab(s, c);
  }
  if (reverse) reverseDirection(s, c);
  cab.direction = value;
  if (reverse && cab.request?.phase === 'waiting') review(s, c);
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
function setThrottle(s: GameState, c: Consist, value: number) {
  const cab = c.cab!;
  if (value && !working(s.vehicles[cab.locomotiveId]))
    throw Error('Die Lok ist liegen geblieben und muss geschleppt werden.');
  if (value && !cab.direction) throw Error('Zuerst Richtung wählen.');
  if (value && c.target === null) {
    beginRolling(s, c);
    delete cab.request;
  }
  cab.throttle = value;
  if (!value && !c.speed && c.target !== null && !cab.request && !cab.mapTarget)
    parkCab(s, c);
}
function operate(s: GameState, c: Consist, a: CabAction) {
  if (a.kind === 'direction') return setDirection(s, c, a.value);
  if (a.kind === 'step') return stepLever(s, c, a);
  const cab = c.cab!;
  if (a.kind === 'drains') {
    cab.drainsOpen = !cab.drainsOpen;
    return;
  }
  if (a.kind === 'reset') {
    setThrottle(s, c, 0);
    cab.brake = 100;
    return;
  }
  if ((a.kind === 'brake' || a.kind === 'locoBrake') && validPercent(a.value)) {
    cab[a.kind] =
      a.kind === 'brake'
        ? brakeSetting(activeProfile(s, cab).brakes, cab.brake, a.value)
        : a.value;
    return;
  }
  if (a.kind === 'throttle' && validPercent(a.value))
    return setThrottle(s, c, a.value);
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
  if (['request', 'ask', 'withdraw', 'reportFree'].includes(action.kind))
    return cabRadio(s, c, action);
  operate(s, c, action);
}
function validRolling(c: Consist) {
  const rolling = c.cab?.rolling;
  if (c.cab?.mapTarget !== undefined)
    return (
      c.cab.mapTarget === true &&
      rolling === undefined &&
      !c.cab.request &&
      c.target !== null
    );
  return (
    rolling === undefined ||
    (rolling === true && c.target !== null && c.stopReason === 'destination')
  );
}
function validLevers(cab: Cab, cutoff: number) {
  return (
    Number.isInteger(cab.direction) &&
    Math.abs(cab.direction) <= cutoff &&
    validPercent(cab.brake) &&
    validPercent(cab.locoBrake) &&
    validPercent(cab.throttle) &&
    (!cab.throttle || cab.direction !== 0)
  );
}
export function restoreCab(s: GameState) {
  const active = s.consists.filter((c) => c.cab !== undefined);
  if (!active.length) return s;
  const c = active[0],
    cab = c.cab,
    profile = cab && cabProfile(s.vehicles[cab.locomotiveId]);
  if (
    active.length !== 1 ||
    !cab ||
    !profile ||
    !validRequest(s, c) ||
    !eligible(s, c, cab.locomotiveId) ||
    !validLevers(cab, profile.cutoff) ||
    !validSteam(profile, cab) ||
    !validCondensate(cab) ||
    !validBrakes(cab, profile.brakes) ||
    [cab.speeding, cab.hasty].some((x) => x !== undefined && x !== true) ||
    (cab.direction &&
      Math.sign(cab.direction) !== s.vehicles[cab.locomotiveId].facing) ||
    !validRolling(c) ||
    c.journey ||
    c.reverseGoal ||
    shuntingOrder(s, cab.locomotiveId)?.status === 'running'
  )
    throw Error('Ungültige Loksteuerung.');
  operate(s, c, { kind: 'reset' });
  return s;
}
