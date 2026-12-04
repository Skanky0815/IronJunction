import { expect, it } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import { applyCommand } from '../../src/simulation/engine';
import { wireRuns } from '../../src/rendering/wires';

it('requires local operation of W11 and locks it while a route uses the siding', () => {
  const s = createWorld(),
    c = s.consists[0];
  s.interlockingMode = 'automatic';
  c.path = [{ edgeId: 'mineLead', direction: 1 }];
  c.head = s.network.edges.mineLead.geometry.length - 110;
  const sw = s.network.switches.find((sw) => sw.id === 'W11')!;
  expect(sw.hand).toBe(true);
  expect(
    s.network.interlockings.every((box) => !box.switchIds.includes(sw.id)),
  ).toBe(true);
  expect(
    wireRuns(s.network).some(
      (run) => run.kind === 'switch' && run.id === sw.id,
    ),
  ).toBe(false);
  const drive = {
    type: 'driveTo' as const,
    consistId: c.id,
    edgeId: 'mineSiding',
    distance: 150,
  };
  applyCommand(s, drive);
  expect(c.journey).toBeUndefined();
  expect(s.reservations).toHaveLength(0);
  expect(sw.active).toBe('mine');
  applyCommand(s, { type: 'switch', switchId: sw.id });
  applyCommand(s, drive);
  expect(c.journey?.edgeId).toBe('mineSiding');
  expect(s.reservations[0].switches).toContainEqual(
    expect.objectContaining({ switchId: sw.id, branch: 'mineSiding' }),
  );
  applyCommand(s, { type: 'switch', switchId: sw.id });
  expect(sw.active).toBe('mineSiding');
  expect(s.events.at(-1)?.kind).toBe('warning');
});
