import { describe, expect, it } from 'vitest';
import type { Command, GameState } from '../../src/shared/types';
import { applyCommand } from '../../src/simulation/engine';
import {
  freeLineEngine,
  lineEngineReason,
} from '../../src/simulation/line-engine-plan';
import {
  detectRoute,
  routeCatalog,
} from '../../src/simulation/detected-routes';
import { routeLevers } from '../../src/simulation/route-levers';
import { locate } from '../../src/simulation/track';
import { orderDestination } from '../../src/simulation/economy-wagons';
import { releaseUsed } from '../helpers/manual-routes';
import {
  COAL,
  ENGINE,
  VAN,
  lineJob,
  lineTrain,
  readyTrain,
  runFor,
} from '../helpers/distribution-yard';

const FALKENRIED = 'falkenried';

function handOver(s: GameState, vehicleId = VAN, neighbourId = FALKENRIED) {
  applyCommand(s, {
    type: 'handToLineEngine',
    locomotiveId: ENGINE,
    vehicleId,
    neighbourId,
  });
}
const group = (s: GameState) => s.consists.find((c) => c.id === 'zug')!;
const reason = (s: GameState, neighbourId = FALKENRIED) =>
  lineEngineReason(s, group(s), neighbourId);
const edge = (s: GameState) =>
  locate(s.network, lineTrain(s).path, lineTrain(s).head).edgeId;
const placed = (s: GameState) =>
  s.consists.flatMap((c) => c.vehicleIds).toSorted();
const trip = (s: GameState) => s.transfers.trips[0];
const coalOrder = (s: GameState) =>
  s.economy.transports.find((t) => t.to === FALKENRIED)!;

function coupled(s: GameState) {
  handOver(s);
  expect(lineJob(s)?.phase, s.events.at(-1)?.message).toBe('coupling');
  expect(
    runFor(s, () => lineJob(s)?.phase !== 'coupling', 40),
    lineTrain(s).status,
  ).toBe(true);
  expect(lineJob(s)?.phase).toBe('brakeTest');
  expect(lineTrain(s).vehicleIds.toSorted()).toEqual(
    [ENGINE, VAN, ...COAL].toSorted(),
  );
}

function throwSwitch(s: GameState, switchId: string, branch: string) {
  if (s.network.switches.find((w) => w.id === switchId)!.active !== branch)
    applyCommand(s, { type: 'switch', switchId });
}

function setRoute(s: GameState, signalId: string, edgeId: string) {
  releaseUsed(s);
  const route = s.network.interlockings
    .flatMap((box) => routeCatalog(s.network, box.id))
    .find((r) => r.signalId === signalId && r.edgeId === edgeId)!;
  for (const p of route.points) throwSwitch(s, p.switchId, p.branch);
  const flanks = detectRoute(s, signalId)!.reservation.flankSwitches;
  for (const f of flanks) throwSwitch(s, f.switchId, f.branch);
  applyCommand(s, { type: 'lockDetectedRoute', signalId });
  const prepared = s.preparedRoutes.find((p) => p.signalId === signalId);
  expect(prepared, s.events.at(-1)?.message).toBeDefined();
  for (const lever of routeLevers(s, prepared!).toReversed())
    applyCommand(s, { type: 'signal', signalId: lever.id, enabled: true });
}

describe('Streckenlok holt den fertigen Zug', () => {
  it('fährt den Ganzzug zum Nachbarn, bringt die Leerwagen zurück und stellt sich ins Bw', () => {
    const s = readyTrain();
    const vehicles = placed(s);
    const balance = s.ledger.balance;
    coupled(s);
    const tested = s.time;
    expect(runFor(s, () => lineJob(s)?.phase === 'away', 10)).toBe(true);
    expect(s.time - tested).toBeGreaterThanOrEqual(299);
    expect(runFor(s, () => trip(s)?.phase === 'arrived', 40)).toBe(true);
    expect(coalOrder(s).delivered).toBeCloseTo(60);
    expect(s.ledger.balance).toBeGreaterThan(balance);
    expect(
      runFor(s, () => !lineJob(s), 80),
      lineTrain(s).status,
    ).toBe(true);
    expect(edge(s)).toBe('shed');
    expect(lineTrain(s).vehicleIds).toEqual([ENGINE]);
    expect(freeLineEngine(s)).toBe(ENGINE);
    const empties = s.consists.find((c) => c.vehicleIds.includes(VAN))!;
    expect(empties.vehicleIds.toSorted()).toEqual([VAN, ...COAL].toSorted());
    expect(COAL.every((id) => s.vehicles[id].load < 1e-6)).toBe(true);
    expect(placed(s)).toEqual(vehicles);
  }, 120000);

  it('nutzt ein freies Gütergleis als Umweg, wenn der Zug auf G3 steht', () => {
    coupled(readyTrain({ track: 'g3', occupied: ['g1', 'g2'] }));
  }, 60000);

  it('hält im Stellwerk von Hand an jedem Signal und wartet auf den Spieler', () => {
    const s = readyTrain();
    const command = (c: Command) => applyCommand(s, c);
    coupled(s);
    command({ type: 'interlockingMode', mode: 'manual' });
    expect(runFor(s, () => trip(s)?.phase === 'ordered', 10)).toBe(true);
    expect(trip(s).waitReason).toBe('Im Stellwerk bei Falkenried anfragen.');
    command({ type: 'offerTransfer', tripId: trip(s).id });
    command({
      type: 'requestLinePermission',
      lineId: 'branch',
      direction: 'outbound',
    });
    expect(
      runFor(s, () => /^Wartet vor Signal/.test(lineTrain(s).status), 5),
    ).toBe(true);
    expect(edge(s)).toBe('g2');
    setRoute(s, 'SpG2o', 'gu');
    expect(runFor(s, () => trip(s).phase === 'departed', 15)).toBe(true);
    const consistId = trip(s).consistId;
    command({ type: 'forwardBlock', lineId: 'branch', consistId });
    expect(
      runFor(s, () => /deine Zustimmung/.test(trip(s).waitReason), 60),
    ).toBe(true);
    command({ type: 'grantDispatch', consistId: lineTrain(s).id });
    expect(
      runFor(s, () => lineTrain(s).status === 'Wartet vor Signal C', 40),
      lineTrain(s).status,
    ).toBe(true);
    setRoute(s, 'C', 'gu');
    expect(
      runFor(s, () => lineTrain(s).status === 'Wartet vor Signal G', 10),
    ).toBe(true);
    setRoute(s, 'G', 'g3');
    expect(runFor(s, () => lineJob(s)?.phase === 'home', 10)).toBe(true);
    expect(edge(s)).toBe('g3');
    expect(
      runFor(s, () => /Hs R 3/.test(lineJob(s)?.waitReason ?? ''), 10),
    ).toBe(true);
    setRoute(s, 'SpG3w', 'bwz');
    expect(runFor(s, () => edge(s) !== 'g3', 10)).toBe(true);
  }, 120000);
});

describe('Streckenlok lehnt unfertige Züge ab', () => {
  it('nimmt den richtig gebildeten Zug an', () => {
    expect(reason(readyTrain())).toBeNull();
  });

  it('verlangt den Pwg an der Ausfahrseite', () => {
    const s = readyTrain({ wagonIds: [...COAL, VAN] });
    expect(reason(s)).toBe(
      'Den Pwg an das Zugende stellen, an dem die Streckenlok ansetzt.',
    );
    handOver(s);
    expect(lineJob(s)).toBeUndefined();
    expect(s.shunting).toHaveLength(0);
  });

  it('weist Wagen mit einem anderen Ziel zurück', () => {
    expect(reason(readyTrain(), 'grossstadt')).toBe(
      'Im Zug stehen Wagen mit einem anderen Ziel.',
    );
    const mixed = readyTrain({ wagonIds: [VAN, ...COAL, 'verteiler-60302'] });
    expect(reason(mixed)).toMatch(/^Wagenaufträge zuerst abschließen/);
  });

  it('nimmt keinen zweiten Zug an, solange sie unterwegs ist', () => {
    const s = readyTrain();
    handOver(s);
    expect(freeLineEngine(s)).toBeUndefined();
    handOver(s);
    expect(s.transfers.lineEngines!.jobs).toHaveLength(1);
    expect(s.events.at(-1)?.message).toBe(
      'Die Streckenlok ist unterwegs oder nicht frei.',
    );
  });

  it('nennt die Handweiche, die im Weg liegt', () => {
    const s = readyTrain();
    const hand = s.network.switches.find((w) => w.id === 'W58')!;
    hand.active = hand.branches.find((branch) => branch !== hand.active)!;
    handOver(s);
    expect(lineJob(s)).toBeUndefined();
    expect(s.events.at(-1)?.message).toBe(
      'Handweiche W58 umstellen, sonst kommt die Streckenlok nicht durch.',
    );
  });
});

it('schickt fertige Wagen im Verteiler nicht auf das Gleis des Dg', () => {
  const s = readyTrain();
  const order = s.orders.find((o) => o.to === FALKENRIED)!;
  expect(orderDestination(order, s)).not.toContain('Dg nach');
});
