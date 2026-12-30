import { coupledPosition } from '../shared/coupled-switches';
import { hpLockReason } from './signal-hp';
import { signalName } from '../shared/signal-labels';
import { switchLabel } from '../shared/switch-labels';
import { signalOccupancy } from './signalling-aspects';
import { slotLockReason } from './signal-slots';
import { blockPostState } from './block-signals';
import type { GameState, Signal } from '../shared/types';
import { requestLinePermission } from './line-blocks';
import {
  signalFlankReason,
  signalHasRoute,
  signalLocked,
  switchLockReason,
} from './signalling';
import { emit } from './engine-events';
import type { CommandOf } from './engine-command-types';

export function togglePause(s: GameState) {
  s.paused = !s.paused;
}
export function clearRadioLog(s: GameState) {
  s.radioClearedAt = s.nextId - 1;
}
export function setSimulationSpeed(s: GameState, command: CommandOf<'speed'>) {
  if (![1, 2, 4, 8].includes(command.speed))
    throw Error('Ungültige Geschwindigkeit.');
  s.speed = command.speed;
}
export function requestLine(
  s: GameState,
  command: CommandOf<'requestLinePermission'>,
) {
  if (!s.network.lines.some((line) => line.id === command.lineId))
    throw Error('Unbekannte Strecke.');
  if (!['inbound', 'outbound'].includes(command.direction))
    throw Error('Ungültige Erlaubnisrichtung.');
  emit(
    s,
    requestLinePermission(s, command.lineId, command.direction),
    'success',
  );
}
export function setInterlockingMode(
  s: GameState,
  command: CommandOf<'interlockingMode'>,
) {
  if (!['automatic', 'manual'].includes(command.mode))
    throw Error('Ungültige Stellwerksbedienung.');
  if (s.reservations.length || s.preparedRoutes.length)
    throw Error('Vor dem Wechsel alle Fahrstraßen auflösen.');
  if (command.mode === 'automatic') {
    for (const line of s.lineBlocks) {
      if (line.block?.kind === 'permission') delete line.block;
      line.offers = [];
    }
  }
  s.interlockingMode = command.mode;
  emit(
    s,
    command.mode === 'automatic'
      ? 'Automatisches Stellwerk eingeschaltet.'
      : 'Manuelle Stellwerksbedienung eingeschaltet.',
  );
}
export function setSignal(s: GameState, command: CommandOf<'signal'>) {
  const signal = s.network.signals.find((x) => x.id === command.signalId);
  if (!signal) throw Error('Unbekanntes Signal.');
  if (signal.kind === 'distant')
    throw Error(
      `Vorsignal ${signalName(s.network, signal.id)} folgt automatisch ${signal.distantFor}.`,
    );
  if (signal.blockPost) return setBlockSignal(s, signal, command.enabled);
  checkSignalLever(s, signal, command);
  signal.enabled = command.enabled;
  reportSignalRequest(s, signal);
}

function checkSignalLever(
  s: GameState,
  signal: Signal,
  command: CommandOf<'signal'>,
) {
  const reason =
    command.hp === undefined ? null : hpLockReason(s, signal, command.hp);
  if (reason) throw Error(reason);
  if (signalLocked(s, signal.id))
    throw Error(
      `Signal ${signalName(s.network, signal.id)}: Signalhebel durch Fahrstraße verriegelt.`,
    );
  const flank = command.enabled ? signalFlankReason(s, signal.id) : null;
  if (flank)
    throw Error(`Signal ${signalName(s.network, signal.id)}: ${flank}.`);
  const slot = slotLockReason(s, signal, command.enabled);
  if (slot) throw Error(`Signal ${signalName(s.network, signal.id)}: ${slot}.`);
  if (
    command.enabled &&
    s.interlockingMode === 'manual' &&
    !signalHasRoute(s, signal.id)
  )
    throw Error('Zuerst den eingestellten Fahrweg als Fahrstraße sperren.');
}

function reportSignalRequest(s: GameState, signal: Signal) {
  const hold = signal.enabled && signalOccupancy(s, signal.id);
  if (hold) return emit(s, hold.reason + '. Fahrt angefordert.');
  emit(
    s,
    `Signal ${signalName(s.network, signal.id)}: ${signal.enabled ? 'Freigabe bei gültiger Fahrstraße angefordert' : 'Halt angefordert'}.`,
  );
}
function setBlockSignal(s: GameState, signal: Signal, enabled: boolean) {
  if (blockPostState(s, signal.blockPost!)?.automatic)
    throw Error(
      `Blocksignal ${signalName(s.network, signal.id)}: Selbstblock aktiv, das Signal stellt sich selbst.`,
    );
  signal.enabled = enabled;
  emit(
    s,
    `Blocksignal ${signalName(s.network, signal.id)}: ${enabled ? 'Fahrt bei freiem Block angefordert' : 'Halt'}.`,
  );
}
export function throwSwitch(s: GameState, command: CommandOf<'switch'>) {
  const sw = s.network.switches.find((x) => x.id === command.switchId);
  if (!sw) throw Error('Unbekannte Weiche.');
  const lockReason = switchLockReason(s, sw.id);
  if (lockReason)
    throw Error(`${switchLabel(s.network, sw.id)} gesperrt: ${lockReason}.`);
  sw.active = sw.active === sw.branches[0] ? sw.branches[1] : sw.branches[0];
  const partner = coupledPosition(s.network, sw.id, sw.active);
  if (partner)
    s.network.switches.find((x) => x.id === partner.id)!.active =
      partner.branch;
  emit(
    s,
    `${switchLabel(s.network, sw.id)} gestellt: ${s.network.edges[sw.active].name}.`,
  );
}
