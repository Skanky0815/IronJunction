import type { Command, Consist, GameState } from '../../shared/types';
import { KW_LINE } from '../../simulation/kleinwalde-line';
import { locate } from '../../simulation/track';
import { signalAspect } from '../../simulation/signalling';

type Check = (s: GameState, c: Consist) => boolean;
type Action = (s: GameState, c: Consist) => Command;
export type Step = {
  label: string;
  text: string;
  done: Check;
  command?: Action;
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
    text,
    command: () => ({ type: 'signal', signalId, enabled: true }),
    done: (s) => signalAspect(s, signalId) === 'proceed',
  };
}

export function release(signalId: string): Step {
  const find = (s: GameState) =>
    s.preparedRoutes.find((r) => r.signalId === signalId);
  return {
    label: 'Fahrstraße auflösen',
    text: 'Der ganze Zug steht. Legen Sie den Fahrstraßenknebel im Stellwerk Kwf zurück, damit die Weichen wieder frei sind.',
    command: (s) => ({ type: 'releasePreparedRoute', routeId: find(s)!.id }),
    done: (s) => !find(s),
  };
}

const automatic = (s: GameState) => s.interlockingMode === 'automatic';

export function dispatch(): Step[] {
  return [
    {
      label: 'Zug anmelden',
      text: 'Noch bleibt P auf Halt. Öffnen Sie Kwf und melden Sie unseren Zug unter „Strecke Lindenau“ mit „Anfragen“ an. Warten Sie auf die Annahme.',
      command: (_, c) => ({
        type: 'offerService',
        lineId: KW_LINE,
        consistId: c.id,
        visit: 1,
      }),
      done: (s, c) =>
        automatic(s) ||
        s.lineBlocks.some((l) => l.id === KW_LINE && l.accepted.includes(c.id)),
    },
    {
      label: 'Erlaubnis anfragen',
      text: 'Lindenau nimmt den Zug an. Fordern Sie mit der Kurbel am Blockapparat die Ausfahrterlaubnis an. Das Erlaubnisfeld wird weiß.',
      command: requestPermission,
      done: (s) =>
        automatic(s) ||
        s.lineBlocks.some(
          (l) => l.id === KW_LINE && l.direction === 'outbound',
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
