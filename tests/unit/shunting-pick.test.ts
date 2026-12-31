import { signalName } from '../../src/shared/signal-labels';
import { settleShunter } from '../helpers/uncouple';
import { describe, expect, it } from 'vitest';
import { applyCommand } from '../../src/simulation/engine';
import { createWorld } from '../../src/simulation/world';
import { detachGroups, pickStep } from '../../src/ui/shunting/shunting-options';
import { scenarios } from '../helpers/scenarios';
import { pickAction } from '../../src/ui/shunting/pick-action';
import { quarryGameSetup } from '../../src/review/quarry-game-setup';

describe('Rangierschritte per Kartenklick', () => {
  it('turns a track click into a drive step to that point', () => {
    const s = createWorld();
    expect(
      pickStep(s, 'lok-01', [], {
        kind: 'track',
        edgeId: 'g3',
        distance: 120.4,
      }),
    ).toEqual({
      kind: 'drive',
      edgeId: 'g3',
      distance: 120.4,
      label: `${s.network.edges.g3.name} · 120 m`,
    });
  });

  it('couples a parked group and leaves it again on a second click', () => {
    const s = createWorld();
    const couple = pickStep(s, 'lok-01', [], {
      kind: 'vehicle',
      id: 'wagen-02',
    });
    if (couple?.kind !== 'couple') throw Error('Kuppelschritt erwartet');
    expect(couple.wagonIds).toEqual(['wagen-01', 'wagen-02', 'wagen-03']);
    const again = pickStep(s, 'lok-01', [couple], {
      kind: 'vehicle',
      id: 'wagen-03',
    });
    expect(again).toMatchObject({ kind: 'detach', wagonIds: couple.wagonIds });
    expect(
      pickStep(s, 'lok-01', [], { kind: 'vehicle', id: 'lok-01' }),
    ).toBeNull();
  });

  it('detaches the clicked coupled wagon and everything beyond it from the locomotive', () => {
    const s = scenarios.t3BeforeWagonsOnGl2();
    applyCommand(s, { type: 'couple', consistId: s.consists[0].id });
    settleShunter(s);
    const ids = s.consists[0].vehicleIds;
    const loco = ids.indexOf('lok-01');
    const clicked = ids[loco === 0 ? 2 : ids.length - 3];
    const step = pickStep(s, 'lok-01', [], { kind: 'vehicle', id: clicked });
    if (step?.kind !== 'detach') throw Error('Abstellschritt erwartet');
    expect(step.wagonIds).toHaveLength(2);
    expect(step.wagonIds).toContain(clicked);
    expect(step.wagonIds).not.toContain('lok-01');
  });
});

describe('Abstellen nur aus dem Verband', () => {
  it('offers only coupled or planned wagons and drops groups already left behind', () => {
    const s = scenarios.t3BeforeWagonsOnGl2();
    expect(detachGroups(s, 'lok-01', [])).toEqual([]);
    applyCommand(s, { type: 'couple', consistId: s.consists[0].id });
    settleShunter(s);
    const ends = detachGroups(s, 'lok-01', []);
    expect(ends).toHaveLength(3);
    expect(ends.map((g) => g.wagonIds.length).sort()).toEqual([1, 2, 3]);
    const parked = s.consists.find((c) => c.vehicleIds.includes('wagen-04'))!;
    const couple = {
      kind: 'couple' as const,
      wagonIds: parked.vehicleIds,
      label: 'G',
    };
    const all = detachGroups(s, 'lok-01', [couple]);
    expect(all).toHaveLength(4);
    const leave = {
      kind: 'detach' as const,
      wagonIds: parked.vehicleIds,
      label: 'G',
    };
    expect(detachGroups(s, 'lok-01', [couple, leave])).toHaveLength(3);
    for (const g of all)
      expect(
        g.wagonIds.every((id) => s.vehicles[id].kind !== 'locomotive'),
      ).toBe(true);
  });
});

describe('Aktionsvorschau und Kartenklick an Ladegleis, Wasserkran und Bekohlung', () => {
  it('loads on the loading siding when coupled wagons have open orders there and drives elsewhere', () => {
    const s = quarryGameSetup();
    const pick = { kind: 'track' as const, edgeId: 'mine', distance: 60 };
    const step = pickStep(s, 'lok-01', [], pick);
    expect(step).toMatchObject({ kind: 'load', site: 'mine' });
    expect(pickAction(s, 'lok-01', [], pick)).toMatchObject({
      kind: 'load',
      title: 'Beladen',
    });
    expect(
      pickStep(s, 'lok-01', [], { kind: 'track', edgeId: 'g3', distance: 50 }),
    ).toMatchObject({ kind: 'drive' });
    expect(pickStep(s, 'lok-01', step ? [step] : [], pick)).toMatchObject({
      kind: 'drive',
    });
  });

  it('turns the water crane and the coaling crane into service steps', () => {
    const s = createWorld();
    expect(
      pickStep(s, 'lok-01', [], { kind: 'waterCrane', craneId: 'depot' }),
    ).toEqual({ kind: 'water', craneId: 'depot', label: 'Wasserkran Bw' });
    expect(
      pickAction(s, 'lok-01', [], { kind: 'coaling', craneId: 'bw' }),
    ).toEqual({ kind: 'coal', title: 'Bekohlen', detail: 'Bekohlung Bw' });
  });

  it('shows exactly the action the click would add and nothing on a locomotive', () => {
    const s = createWorld();
    for (const pick of [
      { kind: 'vehicle' as const, id: 'wagen-02' },
      { kind: 'track' as const, edgeId: 'g3', distance: 40 },
    ])
      expect(pickAction(s, 'lok-01', [], pick)?.kind).toBe(
        pickStep(s, 'lok-01', [], pick)?.kind,
      );
    expect(
      pickAction(s, 'lok-01', [], { kind: 'vehicle', id: 'lok-01' }),
    ).toBeNull();
  });

  it('turns a click between shunting signal and limit board into a pull-out', () => {
    const s = createWorld();
    for (const [edgeId, distance, signalId] of [
      ['lead', 30, 'SpW'],
      ['west', 100, 'SpW'],
      ['de', 120, 'SpO'],
    ] as const) {
      const pick = { kind: 'track' as const, edgeId, distance };
      expect(pickStep(s, 'lok-01', [], pick)).toEqual({
        kind: 'pullOut',
        signalId,
        label: `hinter ${signalName(s.network, signalId)}`,
      });
      expect(pickAction(s, 'lok-01', [], pick)).toMatchObject({
        kind: 'pullOut',
        title: 'Ausziehen',
      });
    }
    expect(
      pickStep(s, 'lok-01', [], { kind: 'track', edgeId: 'de', distance: 30 }),
    ).toMatchObject({ kind: 'drive' });
  });
});
