import { expect, it } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import { pickSelection } from '../../src/rendering/world-view-pick';
import { signalHeadPoint } from '../../src/rendering/signals';
import { switchLanternHead } from '../../src/rendering/switch-lantern-placement';
import {
  containsInterlockingBuilding,
  interlockingBuildingBounds,
  interlockingFocusPoint,
} from '../../src/rendering/interlocking-building-placement';
import {
  journeyMarkerRadius,
  leverMarkerRadius,
} from '../../src/rendering/map-markers';
import {
  trackNameplates as levelPlates,
  trackPlateRows,
} from '../../src/rendering/track-nameplates';

it('selects interlockings within their rendered asset and leaves nearby empty ground unselected', () => {
  const state = createWorld();
  for (const box of state.network.interlockings) {
    const b = interlockingBuildingBounds(state.network, box)!;
    expect(b.width).toBeGreaterThan(0);
    expect(b.height).toBeGreaterThan(0);
    expect(
      pickSelection(state, interlockingFocusPoint(state.network, box), 8),
    ).toEqual({
      kind: 'interlocking',
      id: box.id,
    });
    for (const p of [
      { x: b.x - 0.1, y: box.point.y },
      { x: box.point.x, y: b.y - 0.1 },
    ])
      expect(containsInterlockingBuilding(state.network, box, p)).toBe(false);
    expect(
      pickSelection(state, { x: box.point.x + 19, y: box.point.y + 20 }, 8),
    ).not.toEqual({ kind: 'interlocking', id: box.id });
  }
});

it('keeps target and signal markers compact in screen pixels at every camera zoom', () => {
  for (const scale of [0.1, 0.5, 1, 4, 16, 32]) {
    expect(journeyMarkerRadius(scale) * scale).toBeCloseTo(6);
    expect(leverMarkerRadius(scale) * scale).toBeCloseTo(7);
  }
});

it('spaces nearby track labels without shifting labels in unrelated station areas', () => {
  for (const scale of [0.1, 1, 8, 32]) {
    const trackNameplates = levelPlates(createWorld().network);
    const rows = trackPlateRows(
      trackNameplates.map((p) => ({
        group: p.group,
        x: p.x * scale,
        y: p.y * scale + 40,
      })),
    );
    for (const group of new Set(trackNameplates.map((p) => p.group))) {
      const indices = trackNameplates.flatMap((p, i) =>
        p.group === group ? [i] : [],
      );
      for (let i = 1; i < indices.length; i++)
        expect(rows[indices[i]] - rows[indices[i - 1]]).toBeGreaterThanOrEqual(
          17 - 1e-8,
        );
      const first = indices[0],
        last = indices.at(-1)!;
      expect((rows[first] + rows[last]) / 2).toBeCloseTo(
        ((trackNameplates[first].y + trackNameplates[last].y) * scale) / 2 + 40,
      );
    }
    for (const id of ['bwLead', 'shed', 'coal'])
      expect(trackNameplates.some((p) => p.id === id)).toBe(true);
  }
});

it('never selects signals or switches on the map', () => {
  const state = createWorld();
  for (const scale of [1, 4, 16]) {
    for (const signal of state.network.signals)
      expect(
        pickSelection(state, signalHeadPoint(state.network, signal), scale)
          ?.kind,
      ).not.toBe('signal');
    for (const sw of state.network.switches) {
      const p = state.network.nodes[sw.nodeId].point;
      expect(pickSelection(state, p, scale)?.kind).not.toBe('switch');
      expect(
        pickSelection(state, switchLanternHead(state.network, sw), scale)?.kind,
      ).not.toBe('switch');
    }
  }
});
