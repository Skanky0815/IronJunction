import { describe, expect, it } from 'vitest';
import type { GameState } from '../../src/shared/types';
import { createWorld } from '../../src/simulation/world';
import { applyCommand, tick } from '../../src/simulation/engine';
import { parkShunterInShed } from '../../src/simulation/fixed-timetable';
import { BEYOND_SHUNT_LIMIT } from '../../src/simulation/shunt-permits';
import { locate } from '../../src/simulation/track';
import { validateSave } from '../../src/persistence/save';

function run(s: GameState, limit = 20000) {
  for (let i = 0; i < limit && s.consists.some((c) => c.target !== null); i++)
    tick(s);
}
const permit = (s: GameState, granted = true) =>
  applyCommand(s, {
    type: 'shuntPermit',
    consistId: 'c1',
    markerId: 'Ra-W',
    granted,
  });
const shuntTo = (s: GameState, distance: number) =>
  applyCommand(s, {
    type: 'move',
    consistId: 'c1',
    edgeId: 'lead',
    distance,
  });

describe('FDL-Freigabe über den Rangierhalt', () => {
  it('lässt genau diesen Verband einmal über Ra-W und verlangt danach eine neue Freigabe', () => {
    const s = createWorld(),
      c = s.consists[0];
    applyCommand(s, { type: 'reverse', consistId: c.id });
    shuntTo(s, 200);
    expect(c.target).toBeNull();
    expect(s.events.at(-1)?.message).toContain('Rangierhalttafel West');
    permit(s);
    expect(s.shuntPermits).toEqual([
      { consistId: 'c1', markerId: 'Ra-W', passed: false },
    ]);
    expect(validateSave(structuredClone(s))).toEqual(s);
    shuntTo(s, 200);
    expect(c.target).not.toBeNull();
    run(s);
    expect(locate(s.network, c.path, c.head)).toMatchObject({
      edgeId: 'lead',
      distance: 200,
    });
    expect(s.shuntPermits).toEqual([]);
    for (const r of [...s.reservations])
      applyCommand(s, { type: 'releaseRoute', routeId: r.id });
    applyCommand(s, { type: 'reverse', consistId: c.id });
    shuntTo(s, 50);
    run(s);
    for (const r of [...s.reservations])
      applyCommand(s, { type: 'releaseRoute', routeId: r.id });
    applyCommand(s, { type: 'reverse', consistId: c.id });
    shuntTo(s, 200);
    expect(c.target).toBeNull();
    expect(s.events.at(-1)?.message).toContain('Rangierhalttafel West');
  });

  it('verfällt beim Richtungswechsel und lässt sich zurücknehmen', () => {
    const s = createWorld();
    permit(s);
    permit(s, false);
    expect(s.shuntPermits).toEqual([]);
    permit(s);
    applyCommand(s, { type: 'reverse', consistId: 'c1' });
    expect(s.shuntPermits).toEqual([]);
  });

  it('umgeht weder Streckenerlaubnis noch Konflikte', () => {
    const s = createWorld(),
      c = s.consists[0];
    applyCommand(s, {
      type: 'requestLinePermission',
      lineId: 'west',
      direction: 'inbound',
    });
    const blocker = s.consists[2];
    blocker.path = [{ edgeId: 'lead', direction: -1 }];
    blocker.head = s.network.edges.lead.geometry.length - 300;
    applyCommand(s, { type: 'reverse', consistId: c.id });
    permit(s);
    shuntTo(s, 260);
    run(s);
    expect(locate(s.network, c.path, c.head).distance).toBeLessThan(260);
  });

  it('lässt den Übergabezug ohne Freigabe warten und setzt mit Freigabe fort', () => {
    const s = createWorld();
    parkShunterInShed(s);
    s.network.stopMarkers.find((m) => m.id === 'Ra-W')!.position = {
      edgeId: 'west',
      distance: 165,
      direction: -1,
    };
    applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
    applyCommand(s, { type: 'requestFreight' });
    for (let i = 0; i < 60000 && s.freight!.phase !== 'clearingWest'; i++)
      tick(s);
    for (let i = 0; i < 4000; i++) tick(s);
    expect(s.freight!.phase).toBe('clearingWest');
    expect(s.freight!.waitReason).toContain(BEYOND_SHUNT_LIMIT);
    const loco = s.consists.find((c) => c.id === 'uebergabe')!;
    applyCommand(s, {
      type: 'shuntPermit',
      consistId: loco.id,
      markerId: 'Ra-W',
      granted: true,
    });
    for (let i = 0; i < 20000 && s.freight!.phase === 'clearingWest'; i++)
      tick(s);
    const at = locate(s.network, loco.path, loco.head);
    expect(
      s.freight!.phase,
      `${s.freight!.waitReason} | ${loco.status} | ${at.edgeId} ${at.distance} | ${s.events
        .slice(-3)
        .map((e) => e.message)
        .join(' / ')}`,
    ).not.toBe('clearingWest');
    expect(s.shuntPermits).toEqual([]);
  });
});
