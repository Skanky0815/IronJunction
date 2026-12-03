import { afterEach, expect, it } from 'vitest';
import type { GameState } from '../../src/shared/types';
import { createWorld } from '../../src/simulation/world';
import { applyCommand, tick } from '../../src/simulation/engine';
import { occupancy } from '../../src/simulation/track';
import { portalById, withinZone } from '../../src/simulation/portals';
import { serviceLines } from '../../src/simulation/train-services';

afterEach(() => {
  for (const line of Object.values(serviceLines))
    line.ends = { west: 'west', east: 'east' };
});

function renamedPortals() {
  const s = createWorld();
  applyCommand(s, { type: 'reverse', consistId: 'c1' });
  applyCommand(s, { type: 'switch', switchId: 'W07' });
  applyCommand(s, {
    type: 'move',
    consistId: 'c1',
    edgeId: 'depot',
    distance: s.network.edges.depot.geometry.length - 20,
  });
  for (let i = 0; i < 20000 && s.consists[0].target !== null; i++) tick(s);
  applyCommand(s, { type: 'releaseRoute', routeId: 'F-c1' });
  applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
  for (const portal of s.network.portals)
    portal.id = `portal-${portal.heading}`;
  for (const line of Object.values(serviceLines))
    line.ends = { west: 'portal-west', east: 'portal-east' };
  return s;
}

function checkOffstage(s: GameState) {
  for (const c of s.consists.filter((c) => c.offstage)) {
    const portal = portalById(s.network, c.offstage!);
    const parts = occupancy({
      ...s,
      consists: [{ ...c, offstage: undefined }],
    });
    for (const part of parts) expect(withinZone(portal, part)).toBe(true);
  }
}

it('führt Personenzug und Übergabe allein über die Portaldaten, auch mit anderen Portal-IDs', () => {
  const s = renamedPortals();
  applyCommand(s, { type: 'requestFreight' });
  applyCommand(s, { type: 'passengerSchedule', enabled: true, interval: 900 });
  const seen = new Set<string>();
  for (
    let i = 0;
    i < 60000 &&
    (s.freight!.phase !== 'waiting' || s.passenger!.completedVisits < 1);
    i++
  ) {
    tick(s);
    for (const c of s.consists) if (c.offstage) seen.add(c.offstage);
    if (i % 500 === 0) checkOffstage(s);
  }
  expect(s.freight!.phase).toBe('waiting');
  expect(s.passenger!.completedVisits).toBeGreaterThanOrEqual(1);
  expect([...seen].sort()).toEqual(['portal-east', 'portal-west']);
  expect(s.consists.find((c) => c.id === 'uebergabe')!.offstage).toBe(
    'portal-east',
  );
});
