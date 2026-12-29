import type { Consist, GameState } from '../shared/types';
import type { RadioLeg } from '../shared/shunting-types';
import { powered, type Goal } from './engine-guards';
import { legRoute, planTurns } from './journey-turns';
import { reversedCopy } from './journey-reach';
import { consistLength, locate } from './track';
import { localPullOutSpans, stationTrackSpans } from './operating-track-spans';
import { clearBeyondSignal } from './station-stops';
import { loadingLevel, sectionName } from './loading-siding';
import { loadingZone, hasLoadingSite } from './loading-zones';
import { siteIndustry, siteLabel } from './industries';
import { craneLocations } from './crane-sites';
import { waterCraneGoal } from './water-crane-goal';
import { coalCraneGoal } from './coal-crane-goal';
import { automaticConsist } from './freight';

type Destination = Goal & {
  id: string;
  label: string;
  wagon?: string;
  approach?: string;
  span?: { low: number; high: number };
};
export type RadioOption = { id: string; phrase: string; routes: RadioLeg[][] };

function pullOuts({ network: n }: GameState, length: number): Destination[] {
  const goals: Destination[] = [];
  for (const m of n.stopMarkers) {
    if (!m.pullOutSignal) continue;
    const { edgeId, distance, beyondLimit } = clearBeyondSignal(
      n,
      m.pullOutSignal,
      length,
    );
    if (!beyondLimit)
      goals.push({
        id: 'pull/' + m.id,
        label: m.name.replace('Rangierhalttafel', 'Ausziehgleis'),
        edgeId,
        distance,
      });
  }
  return [...goals, ...localPulls(n, length)];
}
function localPulls(n: GameState['network'], length: number) {
  const goals: Destination[] = [];
  for (const { edgeId, low, high } of localPullOutSpans(n)) {
    if (high - low < length + 4) continue;
    const direction = n.stopMarkers.find(
      (m) =>
        m.position.edgeId === edgeId &&
        (m.position.distance === high || m.position.distance === low),
    )?.position.direction;
    goals.push({
      id: 'pull/' + edgeId,
      edgeId,
      label: n.edges[edgeId].name,
      distance: direction === -1 ? low + 2 : high - 2,
    });
  }
  return goals;
}

function facilities(s: GameState, c: Consist): Destination[] {
  const n = s.network,
    goals: Destination[] = [];
  for (const [edgeId, section] of Object.entries(
    loadingLevel(n)?.loading ?? {},
  )) {
    if (!hasLoadingSite(n, edgeId)) continue;
    const { low, high } = loadingZone(n, edgeId);
    const name = siteIndustry(edgeId, s)
      ? siteLabel(edgeId, s)
      : n.edges[edgeId].name;
    goals.push({
      id: 'site/' + edgeId,
      approach: section.approach,
      edgeId,
      distance: (low + high) / 2,
      label: sectionName(name, edgeId, n),
    });
  }
  return c.vehicleIds.length === 1 ? [...goals, ...cranes(s, c)] : goals;
}
function cranes(s: GameState, c: Consist) {
  const n = s.network,
    goals: Destination[] = [];
  const loco = c.cab!.locomotiveId;
  for (const { plan, id, label } of craneLocations(n)) {
    try {
      const goal =
        plan.kind === 'coal'
          ? coalCraneGoal(s, loco, id)
          : waterCraneGoal(s, loco, id, plan.kind);
      if (goal)
        goals.push({
          ...goal,
          id: 'crane/' + id,
          label: label ?? n.edges[goal.edgeId].name,
        });
    } catch {
      continue;
    }
  }
  return goals;
}

export function parkedWagon(s: GameState, group: Consist) {
  if (
    group.offstage ||
    group.speed ||
    group.target !== null ||
    automaticConsist(s, group) ||
    powered(s, group)
  )
    return;
  const v = s.vehicles[group.vehicleIds[0]];
  const { edgeId, distance } = locate(
    s.network,
    group.path,
    group.head - v.length / 2,
  );
  return {
    edgeId,
    distance,
    label:
      (v.kind === 'locomotive' ? 'Lok ' : 'Wagen ') +
      v.number +
      ' auf ' +
      s.network.edges[edgeId].name,
    id: 'wagon/' + group.id,
    wagon: group.id,
  };
}

function destinations(s: GameState, c: Consist, length: number): Destination[] {
  const tracks = stationTrackSpans(s.network)
    .filter((t) => t.high - t.low >= length)
    .map((span) => ({
      id: 'track/' + span.edgeId,
      edgeId: span.edgeId,
      span,
      distance: (span.low + span.high) / 2,
      label: s.network.edges[span.edgeId].name,
    }));
  const wagons = s.consists.flatMap((group) => parkedWagon(s, group) ?? []);
  return [...tracks, ...facilities(s, c), ...wagons];
}

function route(
  s: GameState,
  start: Consist,
  points: Destination[],
  sign: number,
) {
  const legs: RadioLeg[] = [];
  let train = start,
    facing = sign;
  for (const p of points) {
    const { edgeId, label, wagon, span } = p;
    let distance = p.distance;
    let path = legRoute(s, train, p);
    if (!path) return;
    if (span) {
      distance += (path.legs.at(-1)!.direction * consistLength(s, train)) / 2;
      path = legRoute(s, train, { edgeId, distance });
    }
    if (!path || path.end - train.head < 0.05) return;
    legs.push({ edgeId, label, distance, facing, wagon });
    train = reversedCopy(s, { ...train, path: path.legs, head: path.end });
    facing = -facing;
  }
  return legs;
}

function variants(
  s: GameState,
  c: Consist,
  goal: Destination,
  pulls: Destination[],
) {
  const sign = s.vehicles[c.cab!.locomotiveId].facing;
  const starts = [
    { train: c, sign },
    { train: reversedCopy(s, c), sign: -sign },
  ];
  for (const start of starts) {
    const direct = route(s, start.train, [goal], start.sign);
    if (direct) return [direct];
  }
  const paths = viaOptions(s, starts, goal, pulls);
  if (paths.length) return paths;
  return otherTurns(s, starts, goal);
}
type Start = { train: Consist; sign: number };
function viaOptions(
  s: GameState,
  starts: Start[],
  goal: Destination,
  pulls: Destination[],
) {
  const paths: RadioLeg[][] = [];
  for (const via of pulls) {
    if (via.edgeId === goal.edgeId) continue;
    for (const start of starts) {
      const path = route(s, start.train, [via, goal], start.sign);
      if (path) {
        paths.push(path);
        break;
      }
    }
  }
  return paths;
}
function otherTurns(s: GameState, starts: Start[], goal: Destination) {
  for (const start of starts) {
    const turns = planTurns(s, start.train, goal);
    if (!turns) continue;
    const points = turns.map((t) => ({
      ...t,
      id: t.edgeId,
      label: s.network.edges[t.edgeId].name,
    }));
    const path = route(s, start.train, [...points, goal], start.sign);
    if (path) return [path];
  }
  return [];
}

function atDestination(
  s: GameState,
  c: Consist,
  goal: Destination,
  length: number,
) {
  const pos = locate(s.network, c.path, c.head - (goal.span ? length / 2 : 0));
  return (
    goal.edgeId === pos.edgeId && Math.abs(goal.distance - pos.distance) < 0.05
  );
}

function planningState(s: GameState) {
  const switches = s.network.switches.map((sw) =>
    sw.hand ? { ...sw, hand: false } : sw,
  );
  return { ...s, network: { ...s.network, switches } };
}

function phrase(goal: Destination) {
  if (goal.wagon)
    return (goal.label.startsWith('Lok ') ? 'An die ' : 'An den ') + goal.label;
  if (goal.approach) return goal.approach + ' ' + goal.label;
  if (goal.id.startsWith('track/')) return 'Nach ' + goal.label;
  return 'Bitte Rangierfahrt bis ' + goal.label;
}

export function cabOptions(
  s: GameState,
  c: Consist,
  id?: string,
): RadioOption[] {
  if (!c.cab || c.speed || c.uncoupling) return [];
  const length = consistLength(s, c),
    pulls = pullOuts(s, length);
  const options: RadioOption[] = [];
  const plan = planningState(s);
  for (const goal of [...destinations(plan, c, length), ...pulls]) {
    if (!goal.label || (id && goal.id !== id)) continue;
    if (atDestination(s, c, goal, length)) continue;
    const routes = variants(plan, c, goal, pulls);
    if (!routes.length) continue;
    options.push({ id: goal.id, phrase: phrase(goal), routes });
  }
  return options;
}
