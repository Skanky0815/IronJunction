import type { Consist, GameState, ShuntingOrder } from '../shared/types';
import { driverCall, radio, voiced } from './radio';

function wagonProblem(
  s: GameState,
  c: Consist,
  o: ShuntingOrder,
  reason: string,
) {
  const task = o.steps[o.current];
  const missing =
    'orderIds' in task &&
    task.orderIds
      .map((id) => s.orders.find((x) => x.id === id))
      .find((x) => x && !c.vehicleIds.includes(x.vehicleId));
  return missing
    ? `Wagen ${s.vehicles[missing.vehicleId].number} fehlt an meiner Lok.`
    : reason;
}

export function reportShuntHold(
  s: GameState,
  c: Consist,
  o: ShuntingOrder,
  reason: string | null,
) {
  if (reason === o.reason) return;
  const step = String(o.current + 1);
  if (!reason) {
    if (o.reported && o.reason)
      radio(
        s,
        voiced(driverCall(s, c), 'shunt-resumed', { step }),
        `Rangierauftrag geht mit Schritt ${step} weiter.`,
      );
    return;
  }
  const message = wagonProblem(s, c, o, reason);
  radio(
    s,
    voiced(driverCall(s, c), 'shunt-blocked', { step, reason: message }),
    message,
    'warning',
  );
}

export const finalGoal = (o: ShuntingOrder) =>
  o.steps.findLast((step) => step.kind === 'drive')?.label;

function loadState(s: GameState, ids: string[]) {
  const loads = ids.map((id) => s.vehicles[id]?.load ?? 0);
  if (loads.every((l) => l > 0)) return 'yes';
  return loads.every((l) => l <= 0) ? 'no' : 'mixed';
}

function firstStep(s: GameState, o: ShuntingOrder): Record<string, string> {
  const step = o.steps[0];
  if (step?.kind === 'drive')
    return step === o.steps.findLast((s) => s.kind === 'drive')
      ? { first: '' }
      : { first: 'drive', label: step.label };
  if (step?.kind !== 'couple') return { first: '' };
  return {
    first: 'couple',
    count: String(step.wagonIds.length),
    loaded: loadState(s, step.wagonIds),
  };
}

export function reportShuntingStart(
  s: GameState,
  o: ShuntingOrder,
  c: Consist,
) {
  const goal = finalGoal(o);
  const plan = goal ? `, Ziel: ${goal}` : '';
  radio(
    s,
    {
      ...driverCall(s, c),
      line: { id: 'shunt-start', vars: { plan, ...firstStep(s, o) } },
    },
    `Beginne mit dem Rangierauftrag${plan}.`,
  );
}
