import { expect, it } from 'vitest';
import { stationKeys } from '../../src/shared/district';
import { startStation } from '../../src/simulation/district';
import { networkLevel } from '../../src/levels/catalog';
import {
  trackNameplates,
  trackPlateRows,
} from '../../src/rendering/track-nameplates';
import { equipmentNameplates } from '../../src/rendering/equipment-nameplates';
import {
  spanPoints,
  trackEndPoints,
} from '../../src/rendering/world-view-track-areas';
import { stationTrackSpans } from '../../src/simulation/operating-track-spans';
import { heightAt, switchHeight } from '../../src/simulation/track-height';
import { RAIL_LEVEL } from '../../src/rendering/track-style';
import { portalPoint } from '../../src/simulation/portals';
import { toScreenAt } from '../../src/rendering/camera-transform';

it.each(stationKeys)('uses the tracks and visible rail heights of %s', (id) => {
  const n = startStation(id, false).network;
  const plates = trackNameplates(n);
  const ids = plates.map((p) => p.id);
  expect(new Set(ids).size).toBe(plates.length);
  const marks = networkLevel(n)?.map.markings?.tracks ?? [];
  for (const mark of marks) expect(ids).toContain(mark.id);
  for (const span of stationTrackSpans(n)) {
    const mark = marks.find((m) => (m.edge ?? m.id) === span.edgeId);
    const p = plates.find((p) => p.id === (mark?.id ?? span.edgeId))!;
    expect(p).toBeDefined();
    if (mark?.x !== undefined) continue;
    const distance =
      span.low + (span.high - span.low) * (mark?.fraction ?? 0.5);
    expect(p.z).toBeCloseTo(
      RAIL_LEVEL + heightAt(n.edges[span.edgeId].geometry, distance),
    );
  }
  for (const rotation of [0, Math.PI, 0.6]) {
    const screen = plates.map((p) => ({
      ...toScreenAt({ scale: 0.3, tx: 0, ty: 0, rotation, elevation: 0.6 }, p),
      group: p.group,
    }));
    const rows = trackPlateRows(screen);
    for (const group of new Set(plates.map((p) => p.group))) {
      const ys = rows
        .filter((_, i) => plates[i].group === group)
        .sort((a, b) => a - b);
      ys.slice(1).forEach((y, i) =>
        expect(y - ys[i]).toBeGreaterThanOrEqual(16.99),
      );
    }
  }
  const ends = trackEndPoints(n);
  for (const portal of n.portals)
    expect(ends).not.toContainEqual(
      expect.objectContaining(portalPoint(n, portal)),
    );
});

it('keeps the original Falkenried captions and separates the yards', () => {
  const f = trackNameplates(startStation('falkenried', false).network);
  expect(f).toHaveLength(11);
  expect(f).toContainEqual(
    expect.objectContaining({
      id: 'g4',
      text: 'Gl5 · Übergabe III',
      x: 660,
      y: 326,
    }),
  );
  const w = trackNameplates(startStation('westhafen', false).network);
  expect(w.find((p) => p.id === 'p1')!.z).toBeCloseTo(6 + RAIL_LEVEL);
  expect(w.find((p) => p.id === 'g1')!.z).toBeCloseTo(RAIL_LEVEL);
  expect(w.map((p) => p.text)).toContain('U1 · Umfahrgleis');
  const k = trackNameplates(startStation('kleinwalde', false).network);
  expect(k.map((p) => p.text)).toContain('Gleis 3 · Holzplatz');
});

it('places elevated hand switch markers above the turnout', () => {
  const n = startStation('westhafen', false).network;
  const plates = equipmentNameplates(n);
  const hands = n.switches.filter((sw) => sw.hand && switchHeight(n, sw) > 0);
  expect(hands.length).toBeGreaterThan(0);
  for (const sw of hands)
    expect(
      plates.find((p) => p.kind === 'switch' && p.id === sw.id)!.anchor.z,
    ).toBeCloseTo(switchHeight(n, sw) + RAIL_LEVEL + 1.2);
});

it('labels new station tracks from usable spans and follows their profile', () => {
  const original = startStation('kleinwalde', false).network;
  const e = original.edges.loop;
  const geometry = {
    ...e.geometry,
    profile: [
      [0, 2],
      [e.geometry.length, 5],
    ] as [number, number][],
  };
  const n = {
    ...original,
    stations: original.stations!.map((s) => ({
      ...s,
      trackIds: [...s.trackIds, 'extra'],
    })),
    edges: {
      ...original.edges,
      extra: { ...e, id: 'extra', name: 'Neue Gruppe', geometry },
    },
  };
  const span = stationTrackSpans(n).find((s) => s.edgeId === 'extra')!;
  const p = trackNameplates(n).find((p) => p.id === 'extra')!;
  expect(p.text).toBe('Neue Gruppe');
  expect(p.z).toBeCloseTo(
    RAIL_LEVEL + heightAt(geometry, (span.low + span.high) / 2),
  );
  const path = spanPoints(n, {
    edgeId: 'extra',
    low: 0,
    high: geometry.length,
  });
  expect(path[0].z).toBeCloseTo(RAIL_LEVEL + 2);
  expect(path.at(-1)!.z).toBeCloseTo(RAIL_LEVEL + 5);
  expect(trackNameplates({ ...original, stations: [] })).toEqual([]);
});
