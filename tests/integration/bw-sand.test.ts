import { it, expect } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import { applyCommand, tick } from '../../src/simulation/engine';
import {
  sandConnection,
  sandSite,
  sandOffset,
  SAND_STOCK,
} from '../../src/simulation/sand-service';
import { locomotiveClass } from '../../src/simulation/locomotive-classes';
import { validateSave } from '../../src/persistence/save';
import { canService } from '../../src/simulation/service';
import { curvedSiding } from '../../src/test-levels/kit';
import { vehiclePoses } from '../../src/simulation/track';

const request = {
  type: 'driveToSand',
  vehicleId: 'lok-01',
  craneId: 'sand',
} as const;
function atTower() {
  const s = createWorld(),
    c = s.consists[0],
    v = s.vehicles['lok-01'];
  const site = sandSite(s.network)!;
  c.path = [{ edgeId: 'shed', direction: 1 }];
  c.head = site.distance - sandOffset(s.network, v, site, 1)! + v.length / 2;
  return s;
}
for (const model of ['T 3', 'T 11', 'T 16.1', 'G 8.1', 'P 8', 'S 9', 'G 3']) {
  it.each([1, -1] as const)(
    'aligns ' + model + ' for sanding with orientation %s',
    (facing) => {
      const s = createWorld(),
        c = s.consists[0],
        v = s.vehicles['lok-01'];
      const spec = locomotiveClass('Preußische ' + model)!;
      Object.assign(v, {
        model: spec.model,
        length: spec.length,
        facing,
        sand: 0,
      });
      c.path = [{ edgeId: 'shed', direction: 1 }];
      c.head = sandSite(s.network)!.distance - 24;
      s.interlockingMode = 'automatic';
      applyCommand(s, request);
      for (let i = 0; i < 1500 && !c.service; i++) tick(s);
      expect(c.service?.kind).toBe('sand');
      expect(sandConnection(s, v.id)).toBeTruthy();
      expect(c.speed).toBe(0);
      expect(s.reservations.some((r) => r.consistId === c.id)).toBe(false);
      for (let i = 0; i < 601; i++) tick(s);
      expect(v.sand).toBe(spec.sand);
      expect(s.workshop.sand).toBe(SAND_STOCK - spec.sand);
      expect(canService(s, c, 'sand')).toContain('voll');
    },
  );
}
it('charges only once after pause and load and respects the last kilograms', () => {
  const s = atTower();
  s.workshop.sand = 17;
  applyCommand(s, request);
  for (let i = 0; i < 100; i++) tick(s);
  s.paused = true;
  const saved = validateSave(structuredClone(s));
  tick(saved);
  expect(saved).toEqual(s);
  saved.paused = false;
  for (let i = 0; i < 510; i++) tick(saved);
  expect(saved.vehicles['lok-01'].sand).toBe(67);
  expect(saved.workshop.sand).toBe(0);
  expect(
    saved.events.filter((e) => e.radio?.line?.id === 'service-sand'),
  ).toMatchObject([
    {
      kind: 'warning',
      radio: { role: 'driver', line: { vars: { partial: '1' } } },
    },
  ]);
  expect(
    saved.ledger.entries
      .filter((e) => e.category === 'Sand')
      .map((e) => e.amount),
  ).toEqual([-0.34]);
  expect(canService(saved, saved.consists[0], 'sand')).toContain('leer');
  expect(validateSave(saved)).toEqual(saved);
});
it('rejects misalignment, depleted stock and forged saves', () => {
  const s = atTower(),
    c = s.consists[0];
  c.head += 0.5;
  expect(canService(s, c, 'sand')).toContain('ausrichten');
  s.workshop.sand = -1;
  expect(() => validateSave(s)).toThrow();
});
it('uses the P8 engine on a curve and rejects the vehicle center', () => {
  const s = createWorld(),
    v = s.vehicles['lok-01'],
    c = s.consists[0];
  const curve = curvedSiding(55, 0.65).edges.bogen.geometry;
  s.network.edges.shed.geometry = curve;
  Object.assign(v, {
    model: 'Preußische P 8',
    length: locomotiveClass('Preußische P 8')!.length,
  });
  const site = sandSite(s.network)!;
  c.path = [{ edgeId: 'shed', direction: 1 }];
  c.head = site.distance + v.length / 2;
  expect(sandConnection(s, v.id)).toBeNull();
  c.head -= sandOffset(s.network, v, site, 1)!;
  expect(sandConnection(s, v.id)).toBeTruthy();
  expect(vehiclePoses(s).find((p) => p.id === v.id)?.distance).not.toBeCloseTo(
    site.distance,
  );
});
it.each(['shed', 'shedTwo'])(
  'keeps the selected workshop track %s',
  (edgeId) => {
    const s = createWorld(),
      c = s.consists[0];
    c.path = [{ edgeId, direction: 1 }];
    c.head = s.network.edges[edgeId].geometry.length - 75;
    applyCommand(s, { type: 'driveToWorkshop', vehicleId: 'lok-01', edgeId });
    expect(c.journey?.edgeId).toBe(edgeId);
    for (let i = 0; i < 1500 && !c.service; i++) tick(s);
    expect(c.service?.kind).toBe('repair');
    expect(c.path.at(-1)?.edgeId).toBe(edgeId);
  },
);
