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
  const right = s.network.switches.find((x) => x.id === 'W14')!;
  expect(right.hand).toBe(true);
  expect(sw.active).toBe('dwwMid');
  expect(right.active).toBe('shed');
  applyCommand(s, { type: 'switch', switchId: right.id });
  expect(right.active).toBe('coalLead');
  applyCommand(s, { type: 'switch', switchId: 'W21' });
  applyCommand(s, drive);
  expect(c.journey?.edgeId).toBe('coal');
  expect(s.reservations[0].switches).toEqual(
    expect.arrayContaining([
      expect.objectContaining({ switchId: sw.id, branch: 'dwwMid' }),
      expect.objectContaining({ switchId: right.id, branch: 'coalLead' }),
    ]),
  );
  applyCommand(s, { type: 'switch', switchId: right.id });
  expect(right.active).toBe('coalLead');
  expect(s.events.at(-1)?.kind).toBe('warning');
});

it('requires W20 locally and locks it for the standby siding', () => {
  const s = createWorld(),
    c = s.consists[0];
  s.interlockingMode = 'automatic';
  c.path = [{ edgeId: 'bwLead', direction: 1 }];
  c.head = s.network.edges.bwLead.geometry.length - 30;
  const sw = s.network.switches.find((x) => x.id === 'W20')!;
  expect(sw.hand).toBe(true);
  expect(
    s.network.interlockings.every((box) => !box.switchIds.includes(sw.id)),
  ).toBe(true);
  expect(s.network.edges.standby.shuntOnly).toBe(true);
  applyCommand(s, { type: 'switch', switchId: 'W10' });
  const drive = {
    type: 'driveTo',
    consistId: c.id,
    edgeId: 'standby',
    distance: 75,
  } as const;
  applyCommand(s, drive);
  expect(s.reservations).toHaveLength(0);
  applyCommand(s, { type: 'switch', switchId: sw.id });
  applyCommand(s, drive);
  expect(s.reservations[0].switches).toContainEqual(
    expect.objectContaining({ switchId: sw.id, branch: 'standby' }),
  );
  applyCommand(s, { type: 'switch', switchId: sw.id });
  expect(sw.active).toBe('standby');
});

it('routes to the separate outdoor maintenance track with W21 straight', () => {
  const s = createWorld(),
    c = s.consists[0];
  s.interlockingMode = 'automatic';
  c.path = [{ edgeId: 'bwLead', direction: 1 }];
  c.head = s.network.edges.bwLead.geometry.length - 30;
  const sw = s.network.switches.find((w) => w.id === 'W21')!;
  expect(sw).toMatchObject({
    hand: true,
    active: 'smokebox',
    stem: 'coalLead',
  });
  expect(s.network.edges.smokebox.shuntOnly).toBe(true);
  expect(s.network.nodes.smokebox.point.y).toBeGreaterThan(
    s.network.nodes.coal.point.y,
  );
  applyCommand(s, { type: 'switch', switchId: 'W14' });
  applyCommand(s, { type: 'switch', switchId: 'W21' });
  const drive = {
    type: 'driveToWorkshop',
    vehicleId: 'lok-01',
    edgeId: 'smokebox',
  } as const;
  applyCommand(s, drive);
  expect(s.reservations).toHaveLength(0);
  applyCommand(s, { type: 'switch', switchId: 'W21' });
  applyCommand(s, drive);
  expect(s.reservations[0].switches).toContainEqual(
    expect.objectContaining({ switchId: 'W21', branch: 'smokebox' }),
  );
  applyCommand(s, { type: 'switch', switchId: 'W21' });
  expect(sw.active).toBe('smokebox');
  expect(s.events.at(-1)?.kind).toBe('warning');
});
