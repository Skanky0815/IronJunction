import { analyse, type Analysis, type FlowResult } from './analysis';
import { addFlow, updateFlow } from './draft';
import type { Draft, PortRef } from './model';
import { rounded } from './model';

export function suppliersOf({ flows }: Analysis, input: PortRef) {
  return flows.filter(
    ({ flow }) => flow.to.site === input.site && flow.to.port === input.port,
  );
}

function openAt({ ports }: Analysis, direction: string, ref: PortRef) {
  const found = ports.find(
    (p) =>
      p.direction === direction &&
      p.site.id === ref.site &&
      p.port.id === ref.port,
  );
  return found?.open ?? 0;
}

export function evenShares(analysis: Analysis, input: PortRef) {
  const flows = suppliersOf(analysis, input).filter((f) => f.route);
  const available = (f: FlowResult) =>
    f.assigned + openAt(analysis, 'outputs', f.flow.from);
  const demand =
    openAt(analysis, 'inputs', input) +
    flows.reduce((sum, f) => sum + f.assigned, 0);
  let rest = demand;
  return [...flows]
    .sort((a, b) => available(a) - available(b))
    .map((f, i) => {
      const amount = rounded(Math.min(available(f), rest / (flows.length - i)));
      rest = Math.max(0, rest - amount);
      return { flow: f.flow, assigned: f.assigned, amount };
    });
}

export function shareEvenly(draft: Draft, input: PortRef): Draft {
  return evenShares(analyse(draft), input).reduce(
    (next, { flow, amount }) => updateFlow(next, flow.id, { amount }),
    draft,
  );
}

export function connectSupplier(draft: Draft, from: PortRef, to: PortRef) {
  const analysis = analyse(draft);
  const supply = openAt(analysis, 'outputs', from);
  const demand = openAt(analysis, 'inputs', to);
  const next = addFlow(draft, from, to, Math.min(supply, demand));
  if (next === draft || demand > 0 || supply <= 0) return next;
  return shareEvenly(next, to);
}
