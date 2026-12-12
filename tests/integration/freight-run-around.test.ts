import { expect, it } from 'vitest';
import { parkShunterInShed } from '../../src/simulation/fixed-timetable';
import { loadingWorld } from '../../src/test-levels/loading-world';
import { applyCommand, tick } from '../../src/simulation/engine';
import { occupancy } from '../../src/simulation/track';
import { validateSave } from '../../src/persistence/save';
import { FREIGHT_BAGGAGE } from '../../src/simulation/freight-fleet';
import { PW_DETACHED_PHASES } from '../../src/simulation/freight-pw';
import { finishOrders } from '../helpers/cargo';
import type { GameState } from '../../src/shared/types';

function advance(s: GameState, end: string) {
  const phases = new Set<string>();
  for (let i = 0; i < 80000 && s.freight!.phase !== end; i++) {
    tick(s);
    const f = s.freight!;
    const c = s.consists.find((c) => c.id === f.consistId)!;
    if (!phases.has(f.phase))
      expect(validateSave(structuredClone(s))).toEqual(s);
    phases.add(f.phase);
    if (c.target !== null && c.movementMode === 'train')
      expect(c.vehicleIds.slice(0, 2)).toEqual([
        f.locomotiveId,
        FREIGHT_BAGGAGE,
      ]);
    if (!PW_DETACHED_PHASES.includes(f.phase)) continue;
    expect(c.vehicleIds).toEqual([f.locomotiveId]);
    const pw = s.consists.find((other) =>
      other.vehicleIds.includes(FREIGHT_BAGGAGE),
    )!;
    expect(pw.vehicleIds).toEqual([FREIGHT_BAGGAGE]);
    expect(pw.speed).toBe(0);
    expect(
      occupancy(s)
        .filter((o) => o.consistId === pw.id)
        .every((o) => o.edgeId === f.pwTurnTracks!.holding),
    ).toBe(true);
    if (c.target !== null) expect(c.movementMode).toBe('shunt');
  }
  expect(s.freight!.phase, JSON.stringify(s.freight)).toBe(end);
  return phases;
}

it('umfährt den Dienst-Pw nach der Zustellung und vor der Abholung und zieht jede Zugfahrt', () => {
  const s = loadingWorld();
  parkShunterInShed(s);
  applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
  applyCommand(s, { type: 'requestFreight' });
  const inventory = Object.keys(s.vehicles).sort();
  const deliveredPhases = advance(s, 'waiting');
  expect([...deliveredPhases]).toEqual(
    expect.arrayContaining(PW_DETACHED_PHASES),
  );
  const delivered = s.consists.find((c) =>
    c.vehicleIds.includes(s.freight!.incomingIds[0]),
  )!;
  finishOrders(s, delivered.vehicleIds);
  applyCommand(s, { type: 'readyFreight', consistId: delivered.id });
  const collectedPhases = advance(s, 'complete');
  expect([...collectedPhases]).toEqual(
    expect.arrayContaining([...PW_DETACHED_PHASES, 'pwReturnForPickup']),
  );
  const c = s.consists.find((c) => c.id === s.freight!.consistId)!;
  expect(c.vehicleIds.slice(0, 2)).toEqual([
    s.freight!.locomotiveId,
    FREIGHT_BAGGAGE,
  ]);
  expect(c.offstage).toBe('east');
  expect(Object.keys(s.vehicles).sort()).toEqual(inventory);
  expect(s.freight!.history[0].outboundIds).not.toContain(FREIGHT_BAGGAGE);
  expect(validateSave(JSON.parse(JSON.stringify(s)))).toEqual(s);
});
