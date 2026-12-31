import { loadingWorld } from '../../src/test-levels/loading-world';
import { describe, expect, it } from 'vitest';
import { startWork } from '../helpers/cargo-work';
import { createWorld } from '../../src/simulation/world';
import { applyCommand, tick } from '../../src/simulation/engine';
import { routeCatalog } from '../../src/simulation/detected-routes';
import { locate } from '../../src/simulation/track';
import { storeState } from '../../src/simulation/economy-state';
import { syncCargoVehicle } from '../../src/simulation/economy-wagons';
import { validateSave } from '../../src/persistence/save';
import type { GameState } from '../../src/shared/types';
import { totalLoad } from '../helpers/cargo';

const network = createWorld().network;
const signal = (id: string) => network.signals.find((s) => s.id === id)!;

function parcelTrain() {
  const s = loadingWorld(),
    c = s.consists[0],
    group = s.consists[2];
  c.vehicleIds = [...group.vehicleIds, ...c.vehicleIds];
  s.consists = s.consists.filter((x) => x !== group);
  applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
  applyCommand(s, { type: 'movementMode', consistId: c.id, mode: 'shunt' });
  return { s, c };
}

function redirectParcels(s: GameState) {
  for (const x of s.economy.transports.filter((x) => x.to === 'goodsShed'))
    applyCommand(s, { type: 'cancelTransport', transportId: x.id });
  const t = s.economy.transports[0];
  t.to = 'goodsShed';
  s.economy.demands.find((d) => d.id === t.demandId)!.industryId = 'goodsShed';
  for (const o of s.orders.filter((x) => x.transportId === t.id)) {
    o.to = 'goodsShed';
    o.site = 'goodsShed';
    syncCargoVehicle(s.vehicles[o.vehicleId], o, s);
  }
}

describe('Güterschuppen mit Ladegleis', () => {
  it('zweigt das Ladegleis mit W03 aus Gleis 5 ab und sichert es in Fo', () => {
    const goodsSwitch = network.switches.find((w) => w.id === 'W03')!;
    expect(goodsSwitch).toMatchObject({
      stem: 'g4o',
      branches: ['g4', 'goodsLead'],
    });
    expect(goodsSwitch.hand).toBeUndefined();
    expect(
      network.interlockings.find((i) => i.id === 'Fo')!.switchIds,
    ).toContain('W03');
    for (const id of ['goodsLead', 'goodsShed', 'townCoal', 'freeRamp'])
      expect(network.edges[id].shuntOnly, id).toBe(true);
    const coalSwitch = network.switches.find((w) => w.id === 'W22')!;
    expect(coalSwitch).toMatchObject({
      stem: 'goodsShed',
      branches: ['townCoal', 'goodsLead'],
      active: 'townCoal',
    });
    expect(coalSwitch.hand).toBeUndefined();
    expect(network.edges.g4.to).toBe('g4East');
    expect(signal('SpG')).toMatchObject({
      interlockingId: 'Fo',
      position: { edgeId: 'goodsShed', direction: -1 },
    });
    const w22 = network.turnouts.find((t) => t.switchId === 'W22')!;
    expect(signal('SpG').position.distance).toBeGreaterThan(
      w22.clearance.goodsShed,
    );
    expect(signal('Sp5o').position).toMatchObject({
      edgeId: 'g4',
      direction: 1,
    });
    const end = network.stopMarkers.find((m) => m.id === 'Sh-goodsShed')!;
    expect(end.position).toMatchObject({ edgeId: 'goodsShed', direction: 1 });
  });

  it('führt Rangierfahrten von Osten ins Ladegleis im Fahrstraßenkatalog', () => {
    const routes = routeCatalog(network, 'Fo').filter(
      (r) => r.edgeId === 'goodsShed',
    );
    expect(routes.length).toBeGreaterThan(0);
    expect(
      routes.every((r) =>
        r.points.some((p) => p.switchId === 'W03' && p.branch === 'goodsLead'),
      ),
    ).toBe(true);
  });

  it('stellt Stückgut am Güterschuppen zu und entlädt es ins Lager', () => {
    const { s, c } = parcelTrain();
    const end = s.network.stopMarkers.find((m) => m.id === 'Sh-goodsShed')!;
    applyCommand(s, {
      type: 'driveTo',
      consistId: c.id,
      edgeId: 'goodsShed',
      distance: end.position.distance - 10,
    });
    for (let i = 0; i < 200000 && c.journey; i++) tick(s);
    expect(c.journey, s.events.at(-1)?.message).toBeFalsy();
    expect(locate(s.network, c.path, c.head).edgeId).toBe('goodsShed');
    expect(validateSave(s)).toEqual(s);
    redirectParcels(s);
    const store = storeState(s, 'goodsShed', 'Stückgut')!,
      before = store.amount + store.consumed;
    startWork(s, c.id);
    for (
      let i = 0;
      i < 200000 && s.orders.some((o) => o.phase === 'working');
      i++
    )
      tick(s);
    expect(totalLoad(s, c.vehicleIds)).toBe(0);
    expect(store.amount + store.consumed).toBeCloseTo(before + 24, 6);
    expect(validateSave(s)).toEqual(s);
  });

  it('meldet beim Start Bedarf an Stückgut für den Güterschuppen an', () => {
    const s = loadingWorld();
    expect(
      s.economy.transports.some(
        (t) => t.to === 'goodsShed' && t.commodity === 'Stückgut',
      ),
    ).toBe(true);
  });
});
