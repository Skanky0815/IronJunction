import { stateLevel } from '../../levels/catalog';
import type {
  Command,
  Consist,
  GameState,
  ShuntStep,
} from '../../shared/types';
import { locomotiveShort } from '../../simulation/locomotive-classes';
import { locate } from '../../simulation/track';
import { signalAspect } from '../../simulation/signalling';

type Check = (s: GameState, c: Consist) => boolean;
type Action = (s: GameState, c: Consist) => Command;
export type ShuntDrive = Extract<ShuntStep, { kind: 'drive' }>;
export type Step = {
  label: string;
  text: string;
  done: Check;
  departureSignal?: boolean;
  command?: Action;
  shunting?: [ShuntDrive, ShuntDrive];
  visit?: string;
};

export function lessonPlan(s: GameState) {
  const plan = stateLevel(s)?.tutorial;
  if (!plan) throw Error('Kein Lehrgang für diese Station.');
  return plan;
}
export function lessonBox(s: GameState) {
  return s.network.signals.find((x) => x.id === lessonPlan(s).signal)!
    .interlockingId;
}
export function lessonModel(s: GameState) {
  return locomotiveShort(s.vehicles[lessonEngine(s)]);
}
export function handSwitch(s: GameState, id: string) {
  return s.network.switches.find((sw) => sw.id === id && sw.hand);
}

export function lessonEngine(s: GameState) {
  return lessonPlan(s).engine;
}
export function locomotive(s: GameState) {
  return s.consists.find((c) => c.vehicleIds.includes(lessonEngine(s)))!;
}

export const front = (s: GameState, c: Consist) =>
  locate(s.network, c.path, c.head);

export function busy(s: GameState, c: Consist) {
  return !!(
    s.consists.some((part) => part.uncoupling) ||
    c.journey ||
    c.reverseGoal ||
    c.target !== null ||
    c.speed
  );
}

export function drive(
  label: string,
  text: string,
  edgeId: string,
  distance: number,
  at?: Check,
): Step {
  return {
    label,
    text,
    command: (_, c) => ({ type: 'driveTo', consistId: c.id, edgeId, distance }),
    done: (s, c) => {
      const p = front(s, c);
      return (
        p.edgeId === edgeId &&
        (at ? at(s, c) : Math.abs(p.distance - distance) < 0.5)
      );
    },
  };
}

export function turnout(
  switchId: string,
  branch: string,
  label: string,
  text: string,
): Step {
  return {
    label: switchId + ' → ' + label,
    text,
    command: () => ({ type: 'switch', switchId }),
    done: (s) =>
      s.network.switches.some((w) => w.id === switchId && w.active === branch),
  };
}

export function mode(mode: 'train' | 'shunt', text: string): Step {
  return {
    label: mode === 'train' ? 'Zugfahrt' : 'Rangierfahrt',
    text,
    command: (_, c) => ({ type: 'movementMode', consistId: c.id, mode }),
    done: (_, c) => c.movementMode === mode,
  };
}

export function split(after: number, remaining: number, text: string): Step {
  return {
    label: 'Nach Fahrzeug ' + after + ' trennen',
    text,
    command: (_, c) => ({ type: 'split', consistId: c.id, after }),
    done: (_, c) => c.vehicleIds.length === remaining,
  };
}

export function couple(count: number, text: string): Step {
  return {
    label: 'Ankuppeln',
    text,
    command: (_, c) => ({ type: 'couple', consistId: c.id }),
    done: (_, c) => c.vehicleIds.length === count,
  };
}

export function route(
  signalId: string,
  text: string,
  expectedEdgeId: string,
): Step {
  return {
    label: 'Fahrstraße ' + signalId + ' sperren',
    text,
    command: () => ({ type: 'lockDetectedRoute', signalId, expectedEdgeId }),
    done: (s) =>
      s.preparedRoutes.some(
        (r) => r.signalId === signalId && r.edgeId === expectedEdgeId,
      ),
  };
}

export function signal(signalId: string, text: string, portal: string): Step {
  return {
    label: signalId + ' auf Fahrt',
    departureSignal: true,
    text,
    command: () => ({ type: 'signal', signalId, enabled: true }),
    done: (s, c) =>
      signalAspect(s, signalId) === 'proceed' || c.offstage === portal,
  };
}

export function release(signalId: string, text: string): Step[] {
  const find = (s: GameState) =>
    s.preparedRoutes.find((r) => r.signalId === signalId);
  return [
    {
      label: signalId + ' auf Halt',
      text: `Legen Sie den roten Signalhebel ${signalId} zurück. Erst wenn das Signal Halt zeigt, können Sie die Fahrstraße auflösen.`,
      command: () => ({ type: 'signal', signalId, enabled: false }),
      done: (s) => !s.network.signals.find((x) => x.id === signalId)?.enabled,
    },
    {
      label: 'Fahrstraße auflösen',
      text,
      command: (s) => ({ type: 'releasePreparedRoute', routeId: find(s)!.id }),
      done: (s) => !find(s),
    },
  ];
}

export function interlocking(mode: GameState['interlockingMode']): Step {
  const auto = mode === 'automatic';
  return {
    label: auto ? 'Wechsel zur Automatik' : 'Wechsel auf Handbetrieb',
    text: auto
      ? 'Das Tutorial schaltet auf Automatik, sobald alle Fahrstraßen frei sind.'
      : 'Das Tutorial schaltet auf Handbetrieb, sobald alle Fahrstraßen frei sind.',
    command: () => ({ type: 'interlockingMode', mode }),
    done: (s) => s.interlockingMode === mode,
  };
}

function permissionStep(lineId: string, permission: string): Step {
  return {
    label: 'Erlaubnis anfragen',
    text: permission,
    command: () => ({
      type: 'requestLinePermission',
      lineId,
      direction: 'outbound',
    }),
    done: (s) =>
      s.lineBlocks.some(
        (l) => l.id === lineId && l.block?.kind === 'permission',
      ),
  };
}
export function dispatch(
  lineId: string,
  offer: string,
  permission: string,
): Step[] {
  return [
    {
      label: 'Zug anmelden',
      text: offer,
      command: (_, c) => ({
        type: 'offerService',
        lineId,
        consistId: c.id,
        visit: 1,
      }),
      done: (s, c) =>
        s.lineBlocks.some((l) => l.id === lineId && l.accepted.includes(c.id)),
    },
    permissionStep(lineId, permission),
  ];
}
