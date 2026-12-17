import type {
  Command,
  Consist,
  GameState,
  ShuntStep,
} from '../../shared/types';
import { KW_LINE } from '../../simulation/kleinwalde-line';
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
  visit?:
    | 'zoom'
    | 'jump-station'
    | 'jump-Va'
    | 'industries'
    | 'timetable'
    | 'tempo'
    | 'radio'
    | 'book';
};

export function locomotive(s: GameState) {
  return s.consists.find((c) => c.vehicleIds.includes('t11-01'))!;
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

export function route(signalId: 'A' | 'P', text: string): Step {
  const expectedEdgeId = signalId === 'A' ? 'platform' : 'line';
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

export function signal(signalId: 'A' | 'P', text: string): Step {
  return {
    label: signalId + ' auf Fahrt',
    departureSignal: signalId === 'P',
    text,
    command: () => ({ type: 'signal', signalId, enabled: true }),
    done: (s, c) =>
      signalAspect(s, signalId) === 'proceed' ||
      (signalId === 'P' && c.offstage === KW_LINE),
  };
}

export function release(signalId: string): Step {
  const find = (s: GameState) =>
    s.preparedRoutes.find((r) => r.signalId === signalId);
  return {
    label: 'Fahrstraße auflösen',
    text: 'Auch der letzte Wagen hat den Fahrweg geräumt. Bringen Sie den Fahrstraßenknebel in Kwf in die Mittelstellung. Damit lösen Sie die Sperre und geben die Weiche für andere Fahrten wieder frei.',
    command: (s) => ({ type: 'releasePreparedRoute', routeId: find(s)!.id }),
    done: (s) => !find(s),
  };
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

export function dispatch(): Step[] {
  return [
    {
      label: 'Zug anmelden',
      text: 'Der Streckenblock steht neutral. Weder wir noch Lindenau dürfen einen Zug schicken. Öffnen Sie Kwf und melden Sie unseren Zug unter „Strecke Lindenau“ mit „Anfragen“ an.',
      command: (_, c) => ({
        type: 'offerService',
        lineId: KW_LINE,
        consistId: c.id,
        visit: 1,
      }),
      done: (s, c) =>
        s.lineBlocks.some((l) => l.id === KW_LINE && l.accepted.includes(c.id)),
    },
    {
      label: 'Erlaubnis anfragen',
      text: 'Lindenau hat den Zug angenommen. Jetzt brauchen wir die Erlaubnis für die Strecke. Drücken Sie am Blockapparat auf „Empfang“. Das weiße Feld zeigt an, dass wir die Erlaubnis für eine Fahrt haben.',
      command: requestPermission,
      done: (s) =>
        s.lineBlocks.some(
          (l) => l.id === KW_LINE && l.block?.kind === 'permission',
        ),
    },
  ];
}

function requestPermission(): Command {
  return {
    type: 'requestLinePermission',
    lineId: KW_LINE,
    direction: 'outbound',
  };
}
