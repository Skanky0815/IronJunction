import type {
  CargoOrder,
  Consist,
  GameState,
  ShuntStep,
} from '../../src/shared/types';
import { withFreeHandSwitches } from '../../src/simulation/shunting-approach';
import { deliveryPoint } from '../../src/simulation/shunting-dispatch';
import {
  collect,
  project,
  type Candidate,
} from '../../src/simulation/shunting-search';
import { collectBehind } from '../../src/simulation/shunting-stands';
import { reversedCopy } from '../../src/simulation/journey-reach';
import { consistLength, COUPLER_GAP } from '../../src/simulation/track';
import { ownConsist, type Player } from './player';

type Drop = { state: GameState; node: Candidate };

function pendingLoads(s: GameState, group: Consist) {
  const orders = group.vehicleIds.map((id) =>
    s.orders.find((o) => o.vehicleId === id),
  );
  const open = orders.every(
    (o) => o?.phase === 'pending' && o.operation === 'load',
  );
  return open ? (orders as CargoOrder[]) : [];
}

function firstBatch(s: GameState, train: Consist) {
  const orders = train.vehicleIds
    .slice(0, -1)
    .map((id) => s.orders.find((o) => o.vehicleId === id)!);
  const other = orders.findIndex((o) => o.site !== orders[0].site);
  return other < 0 ? orders : orders.slice(0, other);
}

function dropBatch({ state: s, node }: Drop): Drop | null {
  const orders = firstBatch(s, node.train);
  const point = deliveryPoint(s, node.train, orders);
  if (point?.kind !== 'drive') return null;
  const at = project(s, node.train, point)!;
  const { site } = orders[0];
  const wagonIds = orders.map((o) => o.vehicleId);
  const left = { ...at, id: `${at.id}-${site}`, vehicleIds: wagonIds };
  const rest = {
    ...at,
    vehicleIds: at.vehicleIds.slice(wagonIds.length),
    head: at.head - consistLength(s, left) - COUPLER_GAP,
  };
  const others = s.consists.filter((c) => c.id !== at.id);
  const label = `${point.label}: ${wagonIds.length} Leerwagen`;
  const detach: ShuntStep = { kind: 'detach', wagonIds, label };
  return {
    state: { ...s, consists: [rest, left, ...others] },
    node: { train: rest, steps: [...node.steps, point, detach] },
  };
}

function distribute(s: GameState, node: Candidate, group: Consist) {
  const others = s.consists.filter(
    (c) => c !== group && c.id !== node.train.id,
  );
  let drop: Drop = { state: { ...s, consists: [node.train, ...others] }, node };
  while (drop.node.train.vehicleIds.length > 1) {
    const next = dropBatch(drop);
    if (!next) break;
    drop = next;
  }
  return drop.node.steps.length > node.steps.length ? drop.node.steps : null;
}

function dropCarried(s: GameState, c: Consist, p: Player): ShuntStep[] | null {
  const wagonIds = c.vehicleIds.filter((id) => id !== p.locomotiveId);
  const carried = { ...c, vehicleIds: wagonIds };
  if (!pendingLoads(s, carried).length) return null;
  const train = { ...c, movementMode: 'shunt' as const };
  for (const end of [train, reversedCopy(s, train)]) {
    if (end.vehicleIds.at(-1) !== p.locomotiveId) continue;
    const steps = distribute(s, { train: end, steps: [] }, c);
    if (steps) return steps;
  }
  return null;
}

function sorted(s: GameState, p: Player): ShuntStep[] | null {
  const c = ownConsist(s, p);
  if (c.vehicleIds.length > 1) return dropCarried(s, c, p);
  const start: Candidate = {
    train: { ...c, movementMode: 'shunt' },
    steps: [],
  };
  for (const group of s.consists) {
    if (group.offstage || group.speed !== 0) continue;
    const sites = new Set(pendingLoads(s, group).map((o) => o.site));
    if (sites.size < 2) continue;
    const near = collect(s, start, group);
    for (const node of [near ?? [], collectBehind(s, start)(group)].flat()) {
      if (node.train.vehicleIds.at(-1) !== p.locomotiveId) continue;
      const steps = distribute(s, node, group);
      if (steps) return steps;
    }
  }
  return null;
}

function leaveCarried(s: GameState, p: Player): ShuntStep[] | null {
  const c = ownConsist(s, p);
  const wagonIds = c.vehicleIds.filter((id) => id !== p.locomotiveId);
  if (!wagonIds.length) return null;
  if (!pendingLoads(s, { ...c, vehicleIds: wagonIds }).length) return null;
  return [{ kind: 'detach', wagonIds, label: 'Leerwagen abstellen' }];
}

export function sortEmpties(s: GameState, p: Player) {
  return (
    sorted(s, p) ?? sorted(withFreeHandSwitches(s), p) ?? leaveCarried(s, p)
  );
}
