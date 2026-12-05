import { expect, it } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import { applyCommand } from '../../src/simulation/engine';
import { wireRuns } from '../../src/rendering/wires';
import { coalDeliveryZone } from '../../src/simulation/coal-sites';

it('requires the local Bw hand switch and locks it once a route is reserved', () => {
  const s = createWorld(),
    c = s.consists[0];
  s.interlockingMode = 'automatic';
  c.path = [{ edgeId: 'bwLead', direction: 1 }];
  c.head = s.network.edges.bwLead.geometry.length - 30;
  const sw = s.network.switches.find((sw) => sw.id === 'W10')!;
  expect(sw.hand).toBe(true);
  expect(
    s.network.interlockings.every((box) => !box.switchIds.includes(sw.id)),
  ).toBe(true);
  expect(
    wireRuns(s.network).some(
      (run) => run.kind === 'switch' && run.id === sw.id,
    ),
  ).toBe(false);
  const zone = coalDeliveryZone(s.network);
  const drive = {
    type: 'driveTo' as const,
    consistId: c.id,
    edgeId: 'coal',
    distance: (zone.low + zone.high) / 2,
  };
  applyCommand(s, drive);
  expect(c.journey).toBeUndefined();
  expect(s.reservations).toHaveLength(0);
  expect(sw.active).toBe('shed');
  applyCommand(s, { type: 'switch', switchId: sw.id });
  expect(sw.active).toBe('coal');
  applyCommand(s, drive);
  expect(c.journey?.edgeId).toBe('coal');
  expect(s.reservations[0].switches).toContainEqual(
    expect.objectContaining({ switchId: sw.id, branch: 'coal' }),
  );
  applyCommand(s, { type: 'switch', switchId: sw.id });
  expect(sw.active).toBe('coal');
  expect(s.events.at(-1)?.kind).toBe('warning');
});
