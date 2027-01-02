import { assignLoad } from '../helpers/freight-orders';
import { it, expect } from 'vitest';
import { kleinwalde } from '../../src/simulation/kleinwalde';
import { applyCommand, tick } from '../../src/simulation/engine';
import { locate, occupancy, vehiclePoses } from '../../src/simulation/track';
import type { Command } from '../../src/shared/types';
import { loadingZone } from '../../src/simulation/loading-zones';
import { signalAspect } from '../../src/simulation/signalling';
import { inZone } from '../../src/simulation/cargo';
import { lineStatus } from '../../src/simulation/line-blocks';
import { KW_LINE } from '../../src/simulation/kleinwalde-line';
import { stock } from '../../src/simulation/economy-state';

it('fährt mit der T 11 ein, setzt um, bedient Gleis 3 und fährt mit der Rückfracht aus', () => {
  const s = kleinwalde();
  assignLoad(s, 'wagen-05', 'kwRamp', 'lindenau', 'Getreidesäcke');
  const ids = [...s.consists[0].vehicleIds];
  const loco = () => s.consists.find((c) => c.vehicleIds.includes(ids[0]))!;
  const front = () => locate(s.network, loco().path, loco().head);
  let previous = vehiclePoses(s);
  const traversed = new Set<string>();
  function checkFleet() {
    const poses = vehiclePoses(s);
    if (poses.length !== ids.length) throw Error('Fahrzeugbestand verändert');
    for (const p of poses) {
      const before = previous.find((q) => q.id === p.id);
      if (!before || Math.hypot(p.x - before.x, p.y - before.y) > 1)
        throw Error('Positionssprung ' + p.id);
      if (p.id === ids[0]) traversed.add(p.edgeId);
    }
    previous = poses;
    const spans = occupancy(s);
    for (let i = 0; i < spans.length; i++) {
      const a = spans[i];
      for (let j = 0; j < i; j++) {
        const b = spans[j];
        if (
          a.edgeId === b.edgeId &&
          Math.min(a.high, b.high) - Math.max(a.low, b.low) > 1e-6
        )
          throw Error('Überlappung ' + a.vehicleId + ' / ' + b.vehicleId);
      }
    }
  }
  const send = (command: Command) => {
    const prev = s.events.at(-1);
    applyCommand(s, command);
    checkFleet();
    const e = s.events.at(-1)!;
    if (prev !== e && e.kind === 'warning')
      throw Error(JSON.stringify(command) + ' ' + e.message);
  };
  function until(done: () => boolean, seconds = 400) {
    for (let i = 0; i < seconds * 20 && !done(); i++) {
      tick(s);
      checkFleet();
    }
    if (!done())
      throw Error(
        [
          loco().status,
          JSON.stringify(front()),
          ...s.events.slice(-4).map((e) => e.message),
        ].join(' / '),
      );
  }
  function drive(edgeId: string, distance: number, occupied = false) {
    send({ type: 'driveTo', consistId: loco().id, edgeId, distance });
    until(
      () =>
        !loco().journey &&
        !loco().reverseGoal &&
        loco().target === null &&
        loco().speed === 0,
    );
    expect(loco().stopReason).toBe(occupied ? 'occupied' : 'destination');
    if (!occupied) expect(front().distance).toBeCloseTo(distance, 5);
    expect(s.reservations).toHaveLength(0);
    expect(front().edgeId).toBe(edgeId);
  }
  function changeCoupling(after?: number) {
    const consistId = loco().id;
    const n = s.consists.length;
    send(
      after
        ? { type: 'split', consistId, after }
        : { type: 'couple', consistId },
    );
    until(() => s.consists.every((c) => !c.uncoupling));
    expect(s.consists.length).toBe(n + (after ? 1 : -1));
  }
  const couple = () => changeCoupling();
  const split = (after: number) => changeCoupling(after);

  function route(signalId: string, expectedEdgeId: string) {
    send({ type: 'lockDetectedRoute', signalId, expectedEdgeId });
    send({ type: 'signal', signalId, enabled: true });
  }
  function release(signalId: string) {
    const route = s.preparedRoutes.find((r) => r.signalId === signalId)!;
    expect(route.usedBy).toBe(loco().id);
    send({ type: 'signal', signalId, enabled: false });
    send({ type: 'releasePreparedRoute', routeId: route.id });
    expect(signalAspect(s, signalId)).toBe('halt');
  }
  function setSwitch(switchId: string, branch: string) {
    send({ type: 'switch', switchId });
    expect(s.network.switches.find((w) => w.id === switchId)?.active).toBe(
      branch,
    );
  }
  const pull = () => drive('line', s.network.edges.line.geometry.length - 80);

  route('A', 'platform');
  expect(signalAspect(s, 'Va')).toBe('proceed');
  send({ type: 'pause' });
  drive('platform', 136);
  release('A');
  send({ type: 'returnBlock', lineId: KW_LINE, consistId: loco().id });
  expect(lineStatus(s, KW_LINE).direction).toBe('neutral');
  send({ type: 'movementMode', consistId: loco().id, mode: 'shunt' });

  split(1);
  setSwitch('W2', 'loading');
  drive('head', 21);
  setSwitch('W2', 'loop');
  setSwitch('W3', 'loop');
  setSwitch('W1', 'lead');
  pull();
  setSwitch('W1', 'platform');
  setSwitch('W3', 'platform');
  expect(traversed.has('loop')).toBe(true);

  drive('platform', 110, true);
  couple();
  split(2);
  pull();
  setSwitch('W1', 'lead');
  setSwitch('W2', 'loading');
  setSwitch('W3', 'loop');
  drive('kwRamp', 30);
  split(2);

  const offset = s.vehicles[ids[0]].length + s.vehicles['wagen-03'].length;
  drive('loading', s.network.edges.loading.geometry.length + 11 - offset);
  split(1);
  expect(s.orders.every((o) => inZone(s, o))).toBe(true);

  until(
    () => !s.vehicles['wagen-03'].orderId && !s.vehicles['wagen-04'].orderId,
    1300,
  );
  assignLoad(s, 'wagen-03', 'kwLogs', 'lindenau', 'Rundholz');
  assignLoad(s, 'wagen-04', 'kwRamp', 'lindenau', 'Kartoffeln');
  couple();
  drive('loading', loadingZone(s.network, 'loading').high - 1 - offset);
  split(1);
  expect(
    inZone(
      s,
      s.orders.find((o) => o.commodity === 'Rundholz')!,
    ),
  ).toBe(true);
  until(
    () => s.orders.length === 3 && s.orders.every((o) => o.phase === 'ready'),
    1500,
  );

  couple();
  setSwitch('W3', 'platform');
  drive('kwRamp', 27, true);
  couple();
  pull();
  setSwitch('W2', 'loop');
  setSwitch('W1', 'platform');
  drive('platform', 120, true);
  couple();

  send({ type: 'reverse', consistId: loco().id });
  send({ type: 'movementMode', consistId: loco().id, mode: 'train' });
  expect(loco().vehicleIds).toEqual([ids[0], ...ids.slice(1).reverse()]);
  expect(front().distance).toBeGreaterThan(48);
  expect(lineStatus(s, KW_LINE).state).toBe('free');
  send({
    type: 'offerService',
    lineId: KW_LINE,
    consistId: loco().id,
    visit: 1,
  });
  expect(s.lineBlocks[0].accepted).toContain(loco().id);
  send({
    type: 'requestLinePermission',
    lineId: KW_LINE,
    direction: 'outbound',
  });
  route('P', 'line');
  expect(lineStatus(s, KW_LINE)).toMatchObject({
    state: 'reserved',
    direction: 'outbound',
  });
  expect(signalAspect(s, 'P')).toBe('proceed');
  drive('line', 10);

  expect(lineStatus(s, KW_LINE).state).toBe('occupied');
  send({ type: 'forwardBlock', lineId: KW_LINE, consistId: loco().id });
  expect(lineStatus(s, KW_LINE).operation?.kind).toBe('forwarded');
  release('P');
  expect(s.preparedRoutes).toHaveLength(0);
  expect(s.consists).toHaveLength(1);
  expect(occupancy(s).every((o) => o.edgeId === 'line')).toBe(true);
  expect(front().direction).toBe(-1);
  for (const [id, cargo, load] of [
    ['wagen-03', 'Rundholz', 12],
    ['wagen-04', 'Kartoffeln', 8],
    ['wagen-05', 'Getreidesäcke', 8],
  ] as const)
    expect(s.vehicles[id]).toMatchObject({ cargo, load });
  expect(stock(s, 'kwLogs', 'Rundholz')).toBeCloseTo(0);
  expect(stock(s, 'kwRamp', 'Getreidesäcke')).toBeCloseTo(0);
  expect(stock(s, 'kwRamp', 'Kartoffeln')).toBeCloseTo(0);
  expect(stock(s, 'kwCoal', 'Kohle')).toBeCloseTo(9);
  expect(stock(s, 'kwRamp', 'Stückgut')).toBeCloseTo(7);
}, 30000);
