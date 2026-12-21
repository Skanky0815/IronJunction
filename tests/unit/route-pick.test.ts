import { level as coalLevel } from '../../src/test-levels/levels/e2e-kleinwalde-entladeziel';
import { coalTarget } from '../../src/ui/tutorial/loading-targets';
import { loadingZone } from '../../src/simulation/loading-zones';
import { describe, expect, it } from 'vitest';
import { quarryGameSetup } from '../../src/review/quarry-game-setup';
import { createWorld } from '../../src/simulation/world';
import { routeAction, routeCommands } from '../../src/ui/shunting/route-pick';
import { pickAction } from '../../src/ui/shunting/pick-action';
import type { MapPick } from '../../src/rendering/world-view-types';

const picks: MapPick[] = [
  { kind: 'track', edgeId: 'g3', distance: 40 },
  { kind: 'track', edgeId: 'de', distance: 120 },
  { kind: 'vehicle', id: 'wagen-02' },
  { kind: 'waterCrane', craneId: 'depot' },
  { kind: 'coaling', craneId: 'bw' },
];

function shedEnd(s: ReturnType<typeof createWorld>): MapPick {
  const length = s.network.edges.shed.geometry.length;
  return { kind: 'track', edgeId: 'shed', distance: length - 20 };
}

describe('Fahrziel setzen mit Aktionen am Zeiger', () => {
  it('shows the same actions as picking on the map for a shunting move', () => {
    const s = createWorld(),
      c = s.consists.find((c) => c.vehicleIds.includes('lok-01'))!;
    for (const pick of picks)
      expect(routeAction(s, c.id, pick)).toEqual(
        pickAction(s, 'lok-01', [], pick),
      );
  });

  it('turns each action into the matching commands', () => {
    const s = createWorld(),
      c = s.consists.find((c) => c.vehicleIds.includes('lok-01'))!;
    expect(routeCommands(s, c.id, picks[0])).toEqual([
      { type: 'driveTo', consistId: c.id, edgeId: 'g3', distance: 40 },
    ]);
    expect(routeCommands(s, c.id, picks[1])).toEqual([
      { type: 'pullOut', consistId: c.id, signalId: 'SpO' },
    ]);
    expect(routeCommands(s, c.id, picks[2]).map((x) => x.type)).toEqual([
      'planShunting',
      'startShunting',
    ]);
    expect(routeCommands(s, c.id, picks[3])).toEqual([
      { type: 'driveToWaterCrane', vehicleId: 'lok-01', craneId: 'depot' },
    ]);
    expect(routeCommands(s, undefined, picks[0])).toEqual([]);
  });

  it('drives instead of pulling out as a train', () => {
    const s = createWorld(),
      c = s.consists.find((c) => c.vehicleIds.includes('lok-01'))!;
    c.movementMode = 'train';
    expect(routeAction(s, c.id, picks[1])?.kind).toBe('drive');
    expect(routeCommands(s, c.id, picks[1])).toEqual([
      { type: 'driveTo', consistId: c.id, edgeId: 'de', distance: 120 },
    ]);
  });

  it('offers a repair on the workshop end of the locomotive shed', () => {
    const s = createWorld(),
      c = s.consists.find((c) => c.vehicleIds.includes('lok-01'))!;
    expect(routeAction(s, c.id, shedEnd(s))).toEqual({
      kind: 'repair',
      title: 'Reparieren',
      detail: 'Lokschuppen · Stand 1',
    });
    expect(routeCommands(s, c.id, shedEnd(s))).toEqual([
      { type: 'driveToWorkshop', vehicleId: 'lok-01', edgeId: 'shed' },
    ]);
    expect(
      routeAction(s, c.id, { kind: 'track', edgeId: 'shed', distance: 5 })
        ?.kind,
    ).toBe('drive');
  });

  it.each(['mine', 'mineSiding', 'saw'])(
    'keeps a direct target on %s a drive with coupled wagons',
    (edgeId) => {
      const s = quarryGameSetup();
      const c = s.consists[0];
      if (edgeId === 'saw') {
        const group = s.consists.find((g) =>
          g.vehicleIds.includes('wagen-04'),
        )!;
        c.vehicleIds.push(...group.vehicleIds);
        s.consists = s.consists.filter((g) => g !== group);
      }
      const pick = { kind: 'track' as const, edgeId, distance: 60 };
      if (edgeId !== 'mineSiding')
        expect(pickAction(s, 'lok-01', [], pick)?.kind).toBe(
          edgeId === 'mine' ? 'load' : 'unload',
        );
      expect(routeAction(s, c.id, pick)?.kind).toBe('drive');
      expect(routeCommands(s, c.id, pick)).toEqual([
        { type: 'driveTo', consistId: c.id, edgeId, distance: 60 },
      ]);
    },
  );

  it('explains on a loading track why nothing would be loaded', () => {
    const s = createWorld(),
      c = s.consists.find((c) => c.vehicleIds.includes('lok-01'))!;
    const saw = { kind: 'track' as const, edgeId: 'saw', distance: 100 };
    expect(routeAction(s, c.id, saw)).toEqual({
      kind: 'drive',
      title: 'Hierhin fahren',
      detail:
        'Sägewerk · Schnittholzgleis: erst Wagen ankuppeln, dann be- oder entladen',
    });
    c.vehicleIds.push('wagen-01');
    expect(routeAction(s, c.id, saw)?.detail).toContain('kein offener Auftrag');
  });
});

it('targets only the separate smokebox stand when picking outdoor service', () => {
  const s = createWorld();
  const pick = {
    kind: 'track',
    edgeId: 'smokebox',
    distance: s.network.edges.smokebox.geometry.length - 2,
  } as const;
  expect(routeAction(s, 'c1', pick)?.detail).toBe('Rauchkammerplatz Süd');
  expect(routeCommands(s, 'c1', pick)).toEqual([
    { type: 'driveToWorkshop', vehicleId: 'lok-01', edgeId: 'smokebox' },
  ]);
  expect(
    routeAction(s, 'c1', {
      ...pick,
      edgeId: 'coal',
      distance: s.network.edges.coal.geometry.length - 18,
    })?.kind,
  ).toBe('drive');
});

it('offers a separate deslagging step inside the pit', () => {
  const s = createWorld();
  const pick = {
    kind: 'track',
    edgeId: 'smokebox',
    distance: s.network.edges.smokebox.geometry.length - 40,
  } as const;
  expect(routeAction(s, 'c1', pick)?.title).toBe('Entschlacken');
  expect(routeCommands(s, 'c1', pick)).toEqual([
    { type: 'driveToSlagPit', vehicleId: 'lok-01', edgeId: 'smokebox' },
  ]);
});

it('zeigt Entladen, wenn der Kohlewagen nach dem Richtungswechsel in der Zone steht', () => {
  const state = coalLevel.build();
  const train = state.consists[0];
  const goal = coalTarget(state);
  const pick = { kind: 'track', ...goal } as const;

  expect(routeAction(state, train.id, pick)?.kind).toBe('unload');
  expect(routeCommands(state, train.id, pick)).toEqual([
    { type: 'driveTo', consistId: train.id, ...goal },
  ]);
  expect(
    routeAction(state, train.id, { ...pick, distance: pick.distance + 7 })
      ?.kind,
  ).toBe('drive');
  const coal = state.orders.find((order) => order.site === 'kwCoal')!;
  coal.phase = 'ready';
  expect(routeAction(state, train.id, pick)?.kind).toBe('drive');
});

it('zeigt auch im Falkenrieder Sägewerk die Zustellung zum Entladen an', () => {
  const state = createWorld();
  const train = state.consists.find((c) => c.vehicleIds.includes('lok-01'))!;
  const wagons = state.consists.find((c) => c.vehicleIds.includes('wagen-04'))!;
  wagons.vehicleIds = wagons.vehicleIds.filter((id) => id !== 'wagen-04');
  state.consists = state.consists.filter((c) => c.vehicleIds.length > 0);
  train.movementMode = 'shunt';
  train.vehicleIds = ['wagen-04', 'lok-01'];
  train.path = [{ edgeId: 'saw', direction: 1 }];
  const zone = loadingZone(state.network, 'saw');
  const goal = zone.low + state.vehicles['wagen-04'].length + 0.1;
  train.head = goal - 2;
  const pick = { kind: 'track', edgeId: 'saw', distance: goal } as const;

  expect(routeAction(state, train.id, pick)?.kind).toBe('unload');
  expect(
    routeAction(state, train.id, { ...pick, distance: goal - 1 })?.kind,
  ).toBe('drive');
});
