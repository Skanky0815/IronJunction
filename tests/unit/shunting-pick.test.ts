import { describe, expect, it } from 'vitest';
import { applyCommand } from '../../src/simulation/engine';
import { createWorld } from '../../src/simulation/world';
import { detachGroups, pickStep } from '../../src/ui/shunting/shunting-options';
import { scenarios } from '../helpers/scenarios';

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
