import type {
  Command,
  Consist,
  GameState,
  ShuntStep,
} from '../../src/shared/types';
import { idleWagon } from '../../src/simulation/economy-assign';
import { stock } from '../../src/simulation/economy-state';
import { applyCommand } from '../../src/simulation/engine';
import { ownVehicle } from '../../src/simulation/prices';
import { readyReason } from '../../src/simulation/freight';
import {
  loadingSources,
  type LoadingSource,
} from '../../src/simulation/wagon-source';
import { industryOpen } from './opening';
import { firstMove } from '../../src/simulation/shunting-approach';
import { deliverForeign } from './foreign';
import { finishedGroups, loadedElsewhere } from './groups';
import { asDrive, serviceSteps, type Supplies } from './service';
import { sortEmpties } from './mixed';
import { shortage } from './need';
import { chooseTransfer } from './transfers';
import { goHome, homeOf, returnEmpties, type Home } from './empties';

export type Player = {
  locomotiveId: string;
  home: Home;
  supplies: Supplies;
  nextLook: number;
  lastSwitching: number;
  movedAt: number;
  lastSeen: string;
  gaveUp: number;
  requested: number;
  lastProgress: string;
  notes: string[];
};

const LOOK_INTERVAL = 60;
const PATIENCE = 600;
const RETRY_INTERVAL = 600;
const SWITCH_INTERVAL = 10;

export function createPlayer(s: GameState, locomotiveId: string): Player {
  const home = homeOf(s, locomotiveId);
  const { fuel, water } = s.vehicles[locomotiveId];
  return {
    locomotiveId,
    home,
    supplies: { fuel: fuel!, water: water! },
    nextLook: 0,
    lastSwitching: -1,
    movedAt: s.time,
    lastSeen: '',
    gaveUp: 0,
    requested: 0,
    lastProgress: '',
    notes: [],
  };
}

export function note(s: GameState, p: Player, text: string) {
  const clock = new Date(s.time * 1000).toISOString().slice(11, 16);
  const entry = `${clock} ${text}`;
  if (p.notes.at(-1)?.slice(6) !== text) p.notes.push(entry);
}

export function command(s: GameState, c: Command) {
  const before = s.nextId;
  applyCommand(s, c);
  const last = s.events.at(-1);
  return s.nextId > before && last?.kind === 'warning' ? last.message : null;
}

export function ownConsist(s: GameState, p: Player): Consist {
  return s.consists.find((c) => c.vehicleIds.includes(p.locomotiveId))!;
}

function setHandSwitches(s: GameState, p: Player) {
  const c = ownConsist(s, p);
  const order = s.shunting.find((o) => o.locomotiveId === p.locomotiveId);
  if (order?.status !== 'running' || order.started || c.speed !== 0) return;
  if (s.time < p.lastSwitching + SWITCH_INTERVAL) return;
  p.lastSwitching = s.time;
  const train = { ...c, movementMode: 'shunt' as const };
  const step = asDrive(s, order.steps[order.current]);
  const { turn, switchIds } = firstMove(s, train, step);
  for (const switchId of switchIds) command(s, { type: 'switch', switchId });
  if (!turn || order.dispatch) return;
  const label = s.network.edges[turn.edgeId].name;
  const rest = order.steps.slice(order.current);
  cancelOrder(s, p);
  startSteps(s, p, [{ kind: 'drive', ...turn, label }, ...rest]);
}

function cancelOrder(s: GameState, { locomotiveId }: Player) {
  command(s, { type: 'pauseShunting', locomotiveId });
  command(s, { type: 'cancelShunting', locomotiveId });
}

function bestSource(s: GameState, sources: LoadingSource[]) {
  const rated = sources
    .filter((r) => stock(s, r.from, r.commodity) >= r.amount)
    .filter((r) => industryOpen(s, r.from))
    .map((r) => ({ r, need: shortage(s, r.to, r.commodity) }))
    .sort((a, b) => b.need - a.need);
  return rated[0]?.r ?? null;
}

function assignEmptyWagons(s: GameState, p: Player) {
  for (const c of s.consists)
    for (const id of c.vehicleIds) {
      const wagon = s.vehicles[id];
      if (!ownVehicle(wagon) || !idleWagon(s, wagon, c)) continue;
      const source = bestSource(s, loadingSources(s, wagon));
      if (!source) continue;
      const { from, to, commodity } = source;
      if (
        !command(s, {
          type: 'assignWagonSource',
          vehicleId: id,
          from,
          to,
          commodity,
        })
      )
        note(s, p, `${id}: ${commodity} von ${from} nach ${to}`);
    }
}

function handOverTrain(s: GameState, p: Player) {
  if (s.freight?.phase !== 'waiting') return;
  const group = finishedGroups(s).find((c) => !readyReason(s, c));
  if (!group) return;
  if (!command(s, { type: 'readyFreight', consistId: group.id }))
    note(s, p, `Fertiger Zug gemeldet: ${group.vehicleIds.length} Wagen`);
}

function requestTransfer(s: GameState, p: Player) {
  const choice = chooseTransfer(s);
  if (!choice) return;
  const { neighbourId, wagonIds, text } = choice;
  if (command(s, { type: 'requestStockTransfer', neighbourId, wagonIds }))
    return;
  p.requested++;
  note(s, p, text);
}

function startOrder(s: GameState, p: Player) {
  const { locomotiveId } = p;
  const error = command(s, { type: 'startShunting', locomotiveId });
  const order = s.shunting.find((o) => o.locomotiveId === locomotiveId)!;
  note(s, p, error ?? order.steps.map((x) => x.label).join(' > '));
}

function startSteps(s: GameState, p: Player, steps: ShuntStep[]) {
  const { locomotiveId } = p;
  const error = command(s, { type: 'planShunting', locomotiveId, steps });
  if (error) note(s, p, error);
  else startOrder(s, p);
}

function leaveFormedTrain(s: GameState, p: Player) {
  const order = s.shunting.find((o) => o.locomotiveId === p.locomotiveId)!;
  const wagonIds = order.dispatch!.orderIds.map(
    (id) => s.orders.find((o) => o.id === id)!.vehicleId,
  );
  const steps: ShuntStep[] = [
    ...order.steps.filter((x) => x.kind !== 'detach'),
    { kind: 'detach', wagonIds, label: 'Fertigen Zug abstellen' },
  ];
  startSteps(s, p, steps);
}

function shunt(s: GameState, p: Player) {
  const { locomotiveId } = p;
  const service = serviceSteps(s, p);
  if (service === 'turning') return;
  if (service) return startSteps(s, p, service);
  const goals = loadedElsewhere(s)
    ? (['deliver', 'form'] as const)
    : (['deliver'] as const);
  for (const goal of goals) {
    const error = command(s, { type: 'dispatchShunting', locomotiveId, goal });
    if (error) continue;
    if (goal === 'form') return leaveFormedTrain(s, p);
    return startOrder(s, p);
  }
  const steps =
    deliverForeign(s, p) ??
    sortEmpties(s, p) ??
    returnEmpties(s, p) ??
    goHome(s, p);
  if (steps) startSteps(s, p, steps);
}

function stalled(s: GameState, p: Player) {
  const c = ownConsist(s, p);
  const order = s.shunting.find((o) => o.locomotiveId === p.locomotiveId);
  const step = order?.steps[order.current];
  const loading = step?.kind === 'load' || step?.kind === 'unload';
  if (order?.status !== 'running' || c.speed !== 0 || loading || c.uncoupling)
    p.movedAt = s.time;
  return s.time - p.movedAt > PATIENCE;
}

function giveUp(s: GameState, p: Player) {
  const { locomotiveId } = p;
  const order = s.shunting.find((o) => o.locomotiveId === locomotiveId)!;
  note(s, p, `Neu geplant nach Stillstand: ${order.reason}`);
  p.gaveUp++;
  p.movedAt = s.time;
  cancelOrder(s, p);
}

function nothingNew(s: GameState, p: Player) {
  const seen = JSON.stringify([
    Math.floor(s.time / RETRY_INTERVAL),
    s.turntable,
    s.orders.map((o) => o.id + o.phase),
    s.consists
      .filter((c) => !c.offstage && c.speed === 0)
      .map((c) => [c.vehicleIds, Math.round(c.head)]),
  ]);
  if (seen === p.lastSeen) return true;
  p.lastSeen = seen;
  return false;
}

function waiting(s: GameState, p: Player) {
  const c = ownConsist(s, p);
  const order = s.shunting.find((o) => o.locomotiveId === p.locomotiveId);
  return (
    order?.status === 'running' ||
    !!c.offstage ||
    c.speed !== 0 ||
    c.target !== null ||
    !!c.journey ||
    !!c.uncoupling
  );
}

const QUIET = ['scheduled', 'requested', 'approaching', 'waiting', 'complete'];

function transferMoving(s: GameState) {
  return !!s.freight && !QUIET.includes(s.freight.phase);
}

export function play(s: GameState, p: Player) {
  setHandSwitches(s, p);
  if (s.time < p.nextLook) return;
  p.nextLook = s.time + LOOK_INTERVAL;
  p.lastProgress = s.orders.map((o) => o.id + o.phase).join();
  handOverTrain(s, p);
  requestTransfer(s, p);
  assignEmptyWagons(s, p);
  if (stalled(s, p)) giveUp(s, p);
  if (transferMoving(s) || waiting(s, p) || nothingNew(s, p)) return;
  shunt(s, p);
}
